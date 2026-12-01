import { readFileSync } from "fs";
import { join } from "path";
import { InMemoryKeyValueStore } from "../../storage/memory-store";
import type { ModuleContext, LauncherModule } from "../contracts/module";
import type { KeyValueStore } from "../../contracts/storage";
import type { JsonValue } from "../../shared/types";
import { isLauncherError, LauncherError } from "../errors/launcher-error";
import { createLauncherCore, LauncherCore } from "./launcher-core";

/** Test double: records lifecycle calls in a shared log. */
function makeModule(
  id: string,
  options: {
    dependencies?: string[];
    onInit?: (context: ModuleContext) => Promise<void>;
    onShutdown?: () => Promise<void>;
    log?: string[];
  } = {},
): LauncherModule {
  const log = options.log ?? [];
  return {
    descriptor: { id, version: "1.0.0", dependencies: options.dependencies ?? [] },
    async initialize(context) {
      log.push(`init:${id}`);
      await options.onInit?.(context);
    },
    async shutdown() {
      log.push(`stop:${id}`);
      await options.onShutdown?.();
    },
  };
}

describe("LauncherCore registration", () => {
  it("registers modules and reports their state", () => {
    const core = createLauncherCore({ storage: new InMemoryKeyValueStore() });
    const result = core.register(makeModule("profiles"));
    expect(result.ok).toBe(true);
    expect(core.getModuleState("profiles")).toBe("registered");
    expect(core.getModule("profiles")).toBeDefined();
    expect(core.getStatus().modules).toEqual({ profiles: "registered" });
  });

  it("rejects duplicate module ids", () => {
    const core = createLauncherCore({ storage: new InMemoryKeyValueStore() });
    core.register(makeModule("profiles"));
    const duplicate = core.register(makeModule("profiles"));

    expect(duplicate.ok).toBe(false);
    if (!duplicate.ok) {
      expect(duplicate.error.code).toBe("CORE_DUPLICATE_MODULE");
      expect(duplicate.error.moduleId).toBe("profiles");
    }
  });

  it("rejects malformed descriptors", () => {
    const core = createLauncherCore({ storage: new InMemoryKeyValueStore() });
    const emptyId = core.register({
      descriptor: { id: "  ", version: "1.0.0", dependencies: [] },
      initialize: async () => {},
    });
    expect(emptyId.ok).toBe(false);

    const selfDep = core.register({
      descriptor: { id: "loop", version: "1.0.0", dependencies: ["loop"] },
      initialize: async () => {},
    });
    expect(selfDep.ok).toBe(false);
    if (!selfDep.ok) {
      expect(selfDep.error.code).toBe("CORE_MODULE_INVALID");
    }
  });

  it("rejects registration after initialization started", async () => {
    const core = createLauncherCore({ storage: new InMemoryKeyValueStore() });
    core.register(makeModule("profiles"));
    await core.initialize();

    const late = core.register(makeModule("late"));
    expect(late.ok).toBe(false);
    if (!late.ok) {
      expect(late.error.code).toBe("CORE_INVALID_STATE");
    }
  });
});

describe("LauncherCore initialization", () => {
  it("initializes modules in dependency order and becomes ready", async () => {
    const log: string[] = [];
    const core = createLauncherCore({ storage: new InMemoryKeyValueStore() });
    core.register(makeModule("devices", { log }));
    core.register(makeModule("profiles", { dependencies: ["storage-layer"], log }));
    core.register(makeModule("storage-layer", { log }));

    const result = await core.initialize();

    expect(result.ok).toBe(true);
    expect(log).toEqual([
      "init:devices",
      "init:storage-layer",
      "init:profiles",
    ]);
    expect(core.getState()).toBe("ready");
    if (result.ok) {
      expect(result.value.state).toBe("ready");
      expect(result.value.modules).toEqual({
        devices: "ready",
        "storage-layer": "ready",
        profiles: "ready",
      });
    }
  });

  it("emits state and module lifecycle events", async () => {
    const core = createLauncherCore({ storage: new InMemoryKeyValueStore() });
    const seen: string[] = [];
    core.events.on("core:state-changed", (p) => seen.push(`state:${p.previous}->${p.current}`));
    core.events.on("core:module-registered", (p) => seen.push(`registered:${p.moduleId}`));
    core.events.on("core:module-state-changed", (p) =>
      seen.push(`module:${p.moduleId}:${p.previous}->${p.current}`),
    );

    core.register(makeModule("profiles"));
    await core.initialize();

    expect(seen).toEqual([
      "registered:profiles",
      "state:created->initializing",
      "module:profiles:registered->initializing",
      "module:profiles:initializing->ready",
      "state:initializing->ready",
    ]);
  });

  it("fails fast on a missing dependency and records the error", async () => {
    const core = createLauncherCore({ storage: new InMemoryKeyValueStore() });
    core.register(makeModule("profiles", { dependencies: ["ghost"] }));

    const result = await core.initialize();

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe("CORE_MISSING_DEPENDENCY");
      expect(result.error.details).toMatchObject({ missing: "ghost", moduleId: "profiles" });
    }
    expect(core.getState()).toBe("failed");
  });

  it("detects dependency cycles", async () => {
    const core = createLauncherCore({ storage: new InMemoryKeyValueStore() });
    core.register(makeModule("a", { dependencies: ["b"] }));
    core.register(makeModule("b", { dependencies: ["a"] }));

    const result = await core.initialize();

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe("CORE_DEPENDENCY_CYCLE");
    }
    expect(core.getState()).toBe("failed");
  });

  it("wraps module init failures, stops ready modules and fails the core", async () => {
    const log: string[] = [];
    const core = createLauncherCore({ storage: new InMemoryKeyValueStore() });
    core.register(makeModule("first", { log }));
    core.register(
      makeModule("broken", {
        log,
        onInit: async () => {
          throw new Error("native bridge missing");
        },
      }),
    );

    const result = await core.initialize();

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(isLauncherError(result.error)).toBe(true);
      expect(result.error.code).toBe("CORE_MODULE_INIT_FAILED");
      expect(result.error.moduleId).toBe("broken");
    }
    expect(log).toEqual(["init:first", "init:broken", "stop:first"]);
    expect(core.getState()).toBe("failed");
    expect(core.getModuleState("broken")).toBe("failed");
    expect(core.getModuleState("first")).toBe("stopped");
  });

  it("rejects a second initialization", async () => {
    const core = createLauncherCore({ storage: new InMemoryKeyValueStore() });
    core.register(makeModule("profiles"));
    await core.initialize();

    const again = await core.initialize();
    expect(again.ok).toBe(false);
    if (!again.ok) {
      expect(again.error.code).toBe("CORE_INVALID_STATE");
    }
  });
});

describe("LauncherCore shutdown", () => {
  it("stops modules in reverse initialization order", async () => {
    const log: string[] = [];
    const core = createLauncherCore({ storage: new InMemoryKeyValueStore() });
    core.register(makeModule("a", { log }));
    core.register(makeModule("b", { log, dependencies: ["a"] }));
    await core.initialize();

    const result = await core.shutdown();

    expect(result.ok).toBe(true);
    expect(log).toEqual(["init:a", "init:b", "stop:b", "stop:a"]);
    expect(core.getState()).toBe("stopped");
  });

  it("keeps stopping other modules when one shutdown fails and reports errors", async () => {
    const log: string[] = [];
    const core = createLauncherCore({ storage: new InMemoryKeyValueStore() });
    const reported: LauncherError[] = [];
    core.events.on("core:error", (p) => reported.push(p.error));

    core.register(makeModule("a", { log }));
    core.register(
      makeModule("b", {
        log,
        onShutdown: async () => {
          throw new Error("stop failed");
        },
      }),
    );
    await core.initialize();

    const result = await core.shutdown();

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toHaveLength(1);
      expect(result.error[0]?.code).toBe("CORE_MODULE_SHUTDOWN_FAILED");
      expect(result.error[0]?.moduleId).toBe("b");
    }
    expect(log).toEqual(["init:a", "init:b", "stop:b", "stop:a"]);
    expect(core.getModuleState("b")).toBe("failed");
    expect(core.getModuleState("a")).toBe("stopped");
    expect(core.getState()).toBe("stopped");
    expect(reported).toHaveLength(1);
  });

  it("rejects shutdown before the core is ready", async () => {
    const core = new LauncherCore({ storage: new InMemoryKeyValueStore() });
    const result = await core.shutdown();
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error[0]?.code).toBe("CORE_INVALID_STATE");
    }
  });

  it("passes injected storage to modules through the context", async () => {
    const storage = new InMemoryKeyValueStore();
    const core = new LauncherCore({ storage });
    let seenStore: unknown = null;
    core.register(
      makeModule("probe", {
        onInit: async (context) => {
          seenStore = context.storage;
          await context.storage.set("probe", true);
        },
      }),
    );

    await core.initialize();

    expect(seenStore).toBe(storage);
    expect(await storage.get("probe")).toBe(true);
  });
});

describe("storage dependency inversion", () => {
  /** Minimal custom store, deliberately a different implementation. */
  class MapKeyValueStore implements KeyValueStore {
    private readonly map = new Map<string, JsonValue>();
    async get(key: string): Promise<JsonValue | undefined> {
      return this.map.get(key);
    }
    async set(key: string, value: JsonValue): Promise<void> {
      this.map.set(key, value);
    }
    async delete(key: string): Promise<void> {
      this.map.delete(key);
    }
    async keys(prefix?: string): Promise<readonly string[]> {
      return [...this.map.keys()].filter((k) => prefix === undefined || k.startsWith(prefix));
    }
  }

  it("runs the full lifecycle over an arbitrary KeyValueStore implementation", async () => {
    const store = new MapKeyValueStore();
    const core = createLauncherCore({ storage: store });

    core.register(
      makeModule("writer", {
        onInit: async (context) => {
          await context.storage.set("shared", { written: 42 });
        },
      }),
    );
    core.register(
      makeModule("reader", {
        dependencies: ["writer"],
        onInit: async (context) => {
          const shared = await context.storage.get("shared");
          if (shared !== undefined) {
            await context.storage.set("read-back", shared);
          }
        },
      }),
    );

    const result = await core.initialize();
    expect(result.ok).toBe(true);
    // Data flowed through the custom store itself, not any built-in default.
    expect(await store.get("read-back")).toEqual({ written: 42 });

    const stopped = await core.shutdown();
    expect(stopped.ok).toBe(true);
    expect(core.getState()).toBe("stopped");
  });

  it("hands every module the exact injected store instance (no hidden default)", async () => {
    const store = new MapKeyValueStore();
    const core = new LauncherCore({ storage: store });
    const seen: unknown[] = [];
    for (const id of ["one", "two"]) {
      core.register(
        makeModule(id, {
          onInit: async (context) => {
            seen.push(context.storage);
          },
        }),
      );
    }

    await core.initialize();

    expect(seen).toHaveLength(2);
    expect(seen[0]).toBe(store);
    expect(seen[1]).toBe(store);
  });
});

describe("core architecture rules", () => {
  it("core must not import any concrete storage implementation", () => {
    const source = readFileSync(join(__dirname, "launcher-core.ts"), "utf8");
    expect(source).not.toContain("memory-store");
    expect(source).not.toContain("InMemoryKeyValueStore");
  });
});

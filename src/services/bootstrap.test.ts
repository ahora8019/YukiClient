import { createLauncherCore } from "../core/application/launcher-core";
import type { LauncherError } from "../core/errors/launcher-error";
import type { LauncherModule } from "../core/contracts/module";
import { ProfilesModule } from "../modules/profiles/profiles-module";
import { InMemoryKeyValueStore } from "../storage/memory-store";
import { err, ok } from "../shared/types";
import {
  createBootstrapController,
  type BootstrapResult,
  type BootstrapState,
} from "./bootstrap";

/** Real failing module: its initialize genuinely throws. */
function failingModule(): LauncherModule {
  return {
    descriptor: { id: "boom", version: "1.0.0", dependencies: [] },
    initialize: async () => {
      throw new Error("real init failure");
    },
    shutdown: async () => {},
  };
}

/** Real bootstrap attempt over a real core (success or real init failure). */
async function attemptWith(
  ...modules: readonly LauncherModule[]
): Promise<BootstrapResult> {
  const core = createLauncherCore({ storage: new InMemoryKeyValueStore() });
  for (const module of modules) {
    core.register(module);
  }
  const result = await core.initialize();
  return result.ok ? ok(result.value) : err([result.error]);
}

describe("createBootstrapController", () => {
  it("reaches the ready state on a real successful bootstrap", async () => {
    const controller = createBootstrapController();
    const states: BootstrapState["status"][] = [];
    controller.subscribe((state) => states.push(state.status));

    const final = await controller.start();

    expect(final.status).toBe("ready");
    expect(states).toEqual(["loading", "ready"]);
    // The real service actually initialized the real module set.
    expect(controller.getState().status).toBe("ready");
  });

  it("records real core initialization failures instead of swallowing them", async () => {
    const reported: Array<readonly LauncherError[]> = [];
    const controller = createBootstrapController({
      run: () => attemptWith(failingModule()),
      onError: (errors) => reported.push(errors),
    });

    const final = await controller.start();

    expect(final.status).toBe("failed");
    if (final.status === "failed") {
      expect(final.errors[0]?.code).toBe("CORE_MODULE_INIT_FAILED");
    }
    // Failures are recorded (state) AND reported (sink) — never silent.
    expect(reported).toHaveLength(1);
    expect(reported[0]).toHaveLength(1);
  });

  it("recovers through retry with a real working bootstrap", async () => {
    let attempt = 0;
    const controller = createBootstrapController({
      run: () => {
        attempt += 1;
        return attempt === 1
          ? attemptWith(failingModule())
          : attemptWith(new ProfilesModule());
      },
    });

    expect((await controller.start()).status).toBe("failed");
    const retried = await controller.retry();
    expect(retried.status).toBe("ready");
    expect(attempt).toBe(2);
  });

  it("never rejects: unexpected exceptions become a recorded failed state", async () => {
    const reported: Array<readonly LauncherError[]> = [];
    const controller = createBootstrapController({
      run: () => Promise.reject(new Error("unexpected bootstrap crash")),
      onError: (errors) => reported.push(errors),
    });

    const final = await controller.start();

    expect(final.status).toBe("failed");
    if (final.status === "failed") {
      expect(final.errors[0]?.code).toBe("CORE_BOOTSTRAP_FAILED");
    }
    expect(reported).toHaveLength(1);
  });

  it("start is idempotent while a bootstrap is running or done", async () => {
    let runs = 0;
    const controller = createBootstrapController({
      run: async () => {
        runs += 1;
        return ok({ state: "ready", modules: {} });
      },
    });

    const [first, second] = [controller.start(), controller.start()];
    expect((await first).status).toBe("ready");
    expect((await second).status).toBe("ready");
    expect(runs).toBe(1);
  });

  it("stops notifying unsubscribed listeners", async () => {
    const controller = createBootstrapController({
      run: () => attemptWith(new ProfilesModule()),
    });
    const seen: BootstrapState["status"][] = [];
    const unsubscribe = controller.subscribe((state) => {
      seen.push(state.status);
    });
    unsubscribe();

    await controller.start();

    expect(seen).toEqual([]);
    expect(controller.getState().status).toBe("ready");
  });
});

describe("bootstrap error containment (onError sink failures)", () => {
  it("records the failed state even when the onError sink itself throws", async () => {
    const controller = createBootstrapController({
      run: () => attemptWith(failingModule()),
      onError: () => {
        throw new Error("sink is broken");
      },
    });

    const final = await controller.start();

    expect(final.status).toBe("failed");
    if (final.status === "failed") {
      expect(final.errors[0]?.code).toBe("CORE_MODULE_INIT_FAILED");
    }
    expect(controller.getState().status).toBe("failed");
  });

  it("keeps the no-reject contract when listeners and onError both throw", async () => {
    const controller = createBootstrapController({
      run: () => Promise.reject(new Error("unexpected bootstrap crash")),
      onError: () => {
        throw new Error("sink is broken");
      },
    });
    controller.subscribe(() => {
      throw new Error("listener is broken");
    });

    const final = await controller.start();

    expect(final.status).toBe("failed");
    if (final.status === "failed") {
      expect(final.errors[0]?.code).toBe("CORE_BOOTSTRAP_FAILED");
    }
  });

  it("retry still recovers after a throwing sink", async () => {
    let attempt = 0;
    const controller = createBootstrapController({
      run: () => {
        attempt += 1;
        return attempt === 1
          ? attemptWith(failingModule())
          : attemptWith(new ProfilesModule());
      },
      onError: () => {
        throw new Error("sink is broken");
      },
    });

    expect((await controller.start()).status).toBe("failed");
    expect((await controller.retry()).status).toBe("ready");
  });
});

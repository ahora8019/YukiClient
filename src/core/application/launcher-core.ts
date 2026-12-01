import type { KeyValueStore } from "../../contracts/storage";
import { err, ok, type Result } from "../../shared/types";
import type { CoreEventMap } from "../contracts/events";
import type { LauncherModule, ModuleContext } from "../contracts/module";
import { isLauncherError, LauncherError } from "../errors/launcher-error";
import { EventBus } from "../events/event-bus";
import {
  canTransitionCore,
  canTransitionModule,
  type CoreState,
  type ModuleState,
} from "../lifecycle/transitions";

export interface CoreStatus {
  readonly state: CoreState;
  readonly modules: Readonly<Record<string, ModuleState>>;
}

export interface LauncherCoreOptions {
  /**
   * Storage injected into every module context. Required: the core depends
   * only on the `KeyValueStore` contract — choosing an implementation
   * (in-memory now, persistent later) is the composition root's job.
   */
  readonly storage: KeyValueStore;
  /** Sink for event handler failures (defaults to silent isolation). */
  readonly onEventError?: (error: unknown, eventType: keyof CoreEventMap) => void;
}

interface RegisteredModule {
  readonly module: LauncherModule;
  state: ModuleState;
}

/**
 * Application-level orchestrator of the launcher:
 * module registration, dependency-ordered initialization, lifecycle state
 * transitions, centralized error recording and typed event communication.
 *
 * It never executes game code; launch coordination is planned only.
 */
export class LauncherCore {
  readonly events: EventBus<CoreEventMap>;

  private state: CoreState = "created";
  private readonly modules = new Map<string, RegisteredModule>();
  private readonly initOrder: string[] = [];
  private readonly storage: KeyValueStore;

  constructor(options: LauncherCoreOptions) {
    this.storage = options.storage;
    this.events = new EventBus<CoreEventMap>(options.onEventError);
  }

  register(module: LauncherModule): Result<void, LauncherError> {
    if (this.state !== "created") {
      return err(
        new LauncherError("CORE_INVALID_STATE", `cannot register modules while core is ${this.state}`),
      );
    }

    const { id, version, dependencies } = module.descriptor;
    if (id.trim().length === 0) {
      return err(new LauncherError("CORE_MODULE_INVALID", "module id must not be empty"));
    }
    if (version.trim().length === 0) {
      return err(
        new LauncherError("CORE_MODULE_INVALID", `module "${id}" must declare a version`, {
          moduleId: id,
        }),
      );
    }
    if (dependencies.includes(id)) {
      return err(
        new LauncherError("CORE_MODULE_INVALID", `module "${id}" must not depend on itself`, {
          moduleId: id,
        }),
      );
    }
    if (this.modules.has(id)) {
      return err(
        new LauncherError("CORE_DUPLICATE_MODULE", `module "${id}" is already registered`, {
          moduleId: id,
        }),
      );
    }

    this.modules.set(id, { module, state: "registered" });
    this.events.emit("core:module-registered", { moduleId: id, version });
    return ok(undefined);
  }

  async initialize(): Promise<Result<CoreStatus, LauncherError>> {
    if (this.state !== "created") {
      return err(
        new LauncherError(
          "CORE_INVALID_STATE",
          `cannot initialize core while it is ${this.state}`,
        ),
      );
    }

    const orderResult = this.resolveInitializationOrder();
    if (!orderResult.ok) {
      this.setState("failed");
      this.events.emit("core:error", { error: orderResult.error });
      return err(orderResult.error);
    }

    this.setState("initializing");

    for (const moduleId of orderResult.value) {
      const entry = this.modules.get(moduleId);
      if (!entry) continue; // Unreachable: order is derived from registered modules.

      this.setModuleState(moduleId, entry, "initializing");
      try {
        await entry.module.initialize(this.createContext());
        this.setModuleState(moduleId, entry, "ready");
        this.initOrder.push(moduleId);
      } catch (cause) {
        const error = new LauncherError(
          "CORE_MODULE_INIT_FAILED",
          `module "${moduleId}" failed to initialize`,
          { moduleId, cause },
        );
        this.setModuleState(moduleId, entry, "failed");
        this.events.emit("core:error", { error });
        await this.stopReadyModules();
        this.setState("failed");
        return err(error);
      }
    }

    this.setState("ready");
    return ok(this.getStatus());
  }

  async shutdown(): Promise<Result<void, readonly LauncherError[]>> {
    if (this.state !== "ready") {
      return err([
        new LauncherError("CORE_INVALID_STATE", `cannot shut down core while it is ${this.state}`),
      ]);
    }

    this.setState("stopping");
    const errors = await this.stopReadyModules();
    this.setState("stopped");

    return errors.length > 0 ? err(errors) : ok(undefined);
  }

  getState(): CoreState {
    return this.state;
  }

  getModuleState(moduleId: string): ModuleState | undefined {
    return this.modules.get(moduleId)?.state;
  }

  getModule(moduleId: string): LauncherModule | undefined {
    return this.modules.get(moduleId)?.module;
  }

  getStatus(): CoreStatus {
    const modules: Record<string, ModuleState> = {};
    for (const [id, entry] of this.modules) {
      modules[id] = entry.state;
    }
    return { state: this.state, modules };
  }

  private createContext(): ModuleContext {
    return {
      events: this.events,
      storage: this.storage,
      reportError: (error: LauncherError) => {
        this.events.emit("core:error", { error });
      },
    };
  }

  private setState(next: CoreState): void {
    if (!canTransitionCore(this.state, next)) {
      // Unreachable for correct internal flow; kept as a hard guard.
      throw new LauncherError(
        "CORE_INVALID_STATE",
        `illegal core transition ${this.state} -> ${next}`,
      );
    }
    const previous = this.state;
    this.state = next;
    this.events.emit("core:state-changed", { previous, current: next });
  }

  private setModuleState(moduleId: string, entry: RegisteredModule, next: ModuleState): void {
    if (!canTransitionModule(entry.state, next)) {
      throw new LauncherError(
        "CORE_INVALID_STATE",
        `illegal module transition ${entry.state} -> ${next} for "${moduleId}"`,
        { moduleId },
      );
    }
    const previous = entry.state;
    entry.state = next;
    this.events.emit("core:module-state-changed", { moduleId, previous, current: next });
  }

  /** Kahn's algorithm with registration-order stability for independent modules. */
  private resolveInitializationOrder(): Result<readonly string[], LauncherError> {
    const ids = [...this.modules.keys()];
    const inDegree = new Map<string, number>();
    const dependents = new Map<string, string[]>();

    for (const id of ids) {
      inDegree.set(id, 0);
      dependents.set(id, []);
    }
    for (const [id, entry] of this.modules) {
      for (const dep of entry.module.descriptor.dependencies) {
        if (!this.modules.has(dep)) {
          return err(
            new LauncherError(
              "CORE_MISSING_DEPENDENCY",
              `module "${id}" depends on unregistered module "${dep}"`,
              { moduleId: id, details: { missing: dep, moduleId: id } },
            ),
          );
        }
        inDegree.set(id, (inDegree.get(id) ?? 0) + 1);
        dependents.get(dep)?.push(id);
      }
    }

    const queue = ids.filter((id) => (inDegree.get(id) ?? 0) === 0);
    const order: string[] = [];
    while (queue.length > 0) {
      const id = queue.shift();
      if (id === undefined) break;
      order.push(id);
      for (const dependent of dependents.get(id) ?? []) {
        const next = (inDegree.get(dependent) ?? 0) - 1;
        inDegree.set(dependent, next);
        if (next === 0) queue.push(dependent);
      }
    }

    if (order.length !== ids.length) {
      const stuck = ids.filter((id) => !order.includes(id));
      return err(
        new LauncherError("CORE_DEPENDENCY_CYCLE", `dependency cycle between modules: ${stuck.join(", ")}`, {
          details: { modules: stuck },
        }),
      );
    }

    return ok(order);
  }

  /** Best-effort stop of every ready module in reverse initialization order. */
  private async stopReadyModules(): Promise<readonly LauncherError[]> {
    const errors: LauncherError[] = [];
    for (const moduleId of [...this.initOrder].reverse()) {
      const entry = this.modules.get(moduleId);
      if (!entry || entry.state !== "ready") continue;
      try {
        await entry.module.shutdown?.();
        this.setModuleState(moduleId, entry, "stopped");
      } catch (cause) {
        const error = isLauncherError(cause)
          ? cause
          : new LauncherError(
              "CORE_MODULE_SHUTDOWN_FAILED",
              `module "${moduleId}" failed to shut down cleanly`,
              { moduleId, cause },
            );
        this.setModuleState(moduleId, entry, "failed");
        this.events.emit("core:error", { error });
        errors.push(error);
      }
    }
    return errors;
  }
}

export function createLauncherCore(options: LauncherCoreOptions): LauncherCore {
  return new LauncherCore(options);
}

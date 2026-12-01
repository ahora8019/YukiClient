import type { KeyValueStore } from "../../contracts/storage";
import type { LauncherError } from "../errors/launcher-error";
import type { EventBus } from "../events/event-bus";
import type { CoreEventMap } from "./events";

/** Stable identity of a launcher module. */
export interface ModuleDescriptor {
  readonly id: string;
  /** Contract version of the module (semver string). */
  readonly version: string;
  /** Ids of modules that must initialize before this one. */
  readonly dependencies: readonly string[];
}

/**
 * Dependencies handed to a module at initialization. Modules receive their
 * collaborators here (dependency injection) instead of importing singletons.
 */
export interface ModuleContext {
  readonly events: EventBus<CoreEventMap>;
  readonly storage: KeyValueStore;
  reportError(error: LauncherError): void;
}

/**
 * A launcher module. `initialize` may throw or reject — the core wraps
 * failures in `LauncherError` and drives the lifecycle. `shutdown` must be
 * best-effort cleanup and should not throw.
 */
export interface LauncherModule {
  readonly descriptor: ModuleDescriptor;
  initialize(context: ModuleContext): Promise<void>;
  shutdown?(): Promise<void>;
}

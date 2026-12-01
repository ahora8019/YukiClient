import type { LauncherError } from "../errors/launcher-error";
import type { CoreState, ModuleState } from "../lifecycle/transitions";

/** Core-level typed event map. Modules reuse this bus via their context. */
export interface CoreEventMap {
  "core:state-changed": { previous: CoreState; current: CoreState };
  "core:module-registered": { moduleId: string; version: string };
  "core:module-state-changed": { moduleId: string; previous: ModuleState; current: ModuleState };
  "core:error": { error: LauncherError };
}

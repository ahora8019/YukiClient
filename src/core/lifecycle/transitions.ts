/**
 * Lifecycle state machines for the launcher core and its modules.
 *
 * Terminal states (`stopped`, `failed`) do not accept transitions back into
 * active states: a failed core is never silently restarted, which keeps
 * state transitions predictable and testable.
 */

export type CoreState = "created" | "initializing" | "ready" | "stopping" | "stopped" | "failed";
export type ModuleState = "registered" | "initializing" | "ready" | "failed" | "stopped";

const CORE_TRANSITIONS: Readonly<Record<CoreState, readonly CoreState[]>> = {
  created: ["initializing", "failed"],
  initializing: ["ready", "failed"],
  ready: ["stopping", "failed"],
  stopping: ["stopped", "failed"],
  stopped: [],
  failed: [],
};

const MODULE_TRANSITIONS: Readonly<Record<ModuleState, readonly ModuleState[]>> = {
  registered: ["initializing", "stopped"],
  initializing: ["ready", "failed"],
  ready: ["stopped", "failed"],
  failed: [],
  stopped: [],
};

export function canTransitionCore(from: CoreState, to: CoreState): boolean {
  return CORE_TRANSITIONS[from].includes(to);
}

export function canTransitionModule(from: ModuleState, to: ModuleState): boolean {
  return MODULE_TRANSITIONS[from].includes(to);
}

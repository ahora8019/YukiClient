import type { CoreStatus } from "../core/application/launcher-core";
import { LauncherError } from "../core/errors/launcher-error";
import { err, type Result } from "../shared/types";
import { retryBootstrapLauncherCore } from "./launcherCore";

export type BootstrapResult = Result<CoreStatus, readonly LauncherError[]>;

export type BootstrapState =
  | { readonly status: "loading" }
  | { readonly status: "ready"; readonly core: CoreStatus }
  | { readonly status: "failed"; readonly errors: readonly LauncherError[] };

export interface BootstrapController {
  getState(): BootstrapState;
  /** Listener notified on every state change; returns an unsubscribe function. */
  subscribe(listener: (state: BootstrapState) => void): () => void;
  /**
   * Runs the bootstrap attempt at most once. Resolves with the final state;
   * never rejects — failures become a recorded "failed" state.
   */
  start(): Promise<BootstrapState>;
  /**
   * Controlled recovery: runs `run` again (a fresh core attempt by default).
   * Never rejects.
   */
  retry(): Promise<BootstrapState>;
}

export interface BootstrapControllerOptions {
  /**
   * A complete bootstrap attempt. Defaults to the real launcher-core service
   * with fresh-attempt semantics (correct for both first start and recovery).
   */
  readonly run?: () => Promise<BootstrapResult>;
  /** Sink for every failure record (state + this call). Defaults to console.error. */
  readonly onError?: (errors: readonly LauncherError[]) => void;
}

/**
 * Framework-free bootstrap state machine for the app shell.
 *
 * Responsibilities: loading/ready/failed states, listener subscription,
 * idempotent start, controlled retry, and — critically — converting every
 * failure (Result errors and unexpected throws) into a recorded state plus a
 * reported error. No promise it returns ever rejects.
 */
export function createBootstrapController(
  options: BootstrapControllerOptions = {},
): BootstrapController {
  const run = options.run ?? retryBootstrapLauncherCore;
  const onError =
    options.onError ??
    ((errors: readonly LauncherError[]) => {
      for (const error of errors) {
        console.error(`[bootstrap] ${error.code}: ${error.message}`);
      }
    });

  let state: BootstrapState = { status: "loading" };
  let inflight: Promise<BootstrapState> | null = null;
  const listeners = new Set<(state: BootstrapState) => void>();

  /**
   * Fully contained error sink: a throwing `onError` must never prevent
   * state recording or break the no-reject contract. Last-resort logging is
   * best-effort too (console may be unavailable).
   */
  function report(errors: readonly LauncherError[]): void {
    try {
      onError(errors);
    } catch (thrown) {
      try {
        console.error("[bootstrap] onError sink failed:", thrown);
      } catch {
        // Logging is unavailable; nothing else is safe to do here.
      }
    }
  }

  function notify(next: BootstrapState): void {
    for (const listener of [...listeners]) {
      try {
        listener(next);
      } catch (thrown) {
        report([
          new LauncherError("CORE_BOOTSTRAP_FAILED", "bootstrap state listener failed", {
            cause: thrown,
          }),
        ]);
      }
    }
  }

  function transition(next: BootstrapState): BootstrapState {
    state = next;
    notify(next);
    return next;
  }

  /** Records the failed state first; reporting can never block recording. */
  function fail(errors: readonly LauncherError[]): BootstrapState {
    const next = transition({ status: "failed", errors });
    report(errors);
    return next;
  }

  async function attempt(): Promise<BootstrapResult> {
    try {
      return await run();
    } catch (thrown) {
      return err([
        new LauncherError("CORE_BOOTSTRAP_FAILED", "bootstrap attempt threw unexpectedly", {
          cause: thrown,
        }),
      ]);
    }
  }

  async function execute(): Promise<BootstrapState> {
    transition({ status: "loading" });
    const result = await attempt();
    return result.ok
      ? transition({ status: "ready", core: result.value })
      : fail(result.error);
  }

  /** Serializes attempts; any unexpected throw becomes a failed state. */
  function schedule(): Promise<BootstrapState> {
    const next = (inflight ?? Promise.resolve())
      .then(() => execute())
      .catch((thrown: unknown) =>
        fail([
          new LauncherError("CORE_BOOTSTRAP_FAILED", "bootstrap attempt failed unexpectedly", {
            cause: thrown,
          }),
        ]),
      );
    inflight = next;
    return next;
  }

  return {
    getState: () => state,
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    start: () => inflight ?? schedule(),
    retry: () => schedule(),
  };
}

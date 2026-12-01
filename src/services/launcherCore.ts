import type { LauncherError } from "../core/errors/launcher-error";
import {
  createLauncherCore,
  type CoreStatus,
  type LauncherCore,
} from "../core/application/launcher-core";
import { DevicesModule } from "../modules/devices/devices-module";
import { PerformanceModule } from "../modules/performance/performance-module";
import { ProfilesModule } from "../modules/profiles/profiles-module";
import { RuntimeModule } from "../modules/runtime/runtime-module";
import { VersionsModule } from "../modules/versions/versions-module";
import { InMemoryKeyValueStore } from "../storage/memory-store";
import { err, ok, type Result } from "../shared/types";

/**
 * Composition root for the launcher core.
 *
 * The UI never constructs modules directly; it calls
 * `bootstrapLauncherCore()` once and reads services via `getLauncherCore()`.
 * Storage is injected here: the current build uses the in-memory store
 * (honest — nothing persists yet); a device-persisting KeyValueStore
 * adapter can replace it without touching any module.
 */

export type BootstrapResult = Result<CoreStatus, readonly LauncherError[]>;

let instance: LauncherCore | null = null;
let bootstrapPromise: Promise<BootstrapResult> | null = null;

export function getLauncherCore(): LauncherCore {
  if (!instance) {
    instance = createLauncherCore({ storage: new InMemoryKeyValueStore() });
  }
  return instance;
}

/** Idempotent: safe to call from React effects that may re-run. */
export function bootstrapLauncherCore(): Promise<BootstrapResult> {
  if (!bootstrapPromise) {
    bootstrapPromise = runBootstrap();
  }
  return bootstrapPromise;
}

/**
 * Controlled recovery: a failed core is terminal by design (fail-fast), so
 * retrying means abandoning it and attempting a bootstrap on a fresh core
 * instance. Also usable as the "fresh attempt" entry point.
 */
export function retryBootstrapLauncherCore(): Promise<BootstrapResult> {
  instance = null;
  bootstrapPromise = null;
  return bootstrapLauncherCore();
}

async function runBootstrap(): Promise<BootstrapResult> {
  const core = getLauncherCore();

  const registrationErrors: LauncherError[] = [];
  for (const module of [
    new ProfilesModule(),
    new VersionsModule(),
    new RuntimeModule(),
    new DevicesModule(),
    new PerformanceModule(),
  ]) {
    const registered = core.register(module);
    if (!registered.ok) {
      registrationErrors.push(registered.error);
    }
  }
  if (registrationErrors.length > 0) {
    return err(registrationErrors);
  }

  const initialized = await core.initialize();
  if (!initialized.ok) {
    return err([initialized.error]);
  }
  return ok(initialized.value);
}

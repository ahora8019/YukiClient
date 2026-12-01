import type { JavaRuntimeInfo, RuntimeRequirement } from "../../contracts/runtime";
import type { LauncherModule, ModuleContext, ModuleDescriptor } from "../../core/contracts/module";
import type { Result } from "../../shared/types";
import type { LauncherError } from "../../core/errors/launcher-error";
import { isRuntimeCompatible, selectRuntime } from "./runtime-compatibility";

/**
 * Runtime module: registry of detected Java runtimes and compatibility
 * checks. Detection is populated by the platform adapter later; this module
 * never installs or launches a JVM.
 */
export class RuntimeModule implements LauncherModule {
  readonly descriptor: ModuleDescriptor = {
    id: "runtime",
    version: "1.0.0",
    dependencies: [],
  };

  private detected: readonly JavaRuntimeInfo[] = [];

  async initialize(_context: ModuleContext): Promise<void> {
    // Nothing detected until the platform adapter reports runtimes.
  }

  /** Populated by platform detection (native adapter) — empty means none. */
  setDetectedRuntimes(runtimes: readonly JavaRuntimeInfo[]): void {
    this.detected = [...runtimes];
  }

  getDetectedRuntimes(): readonly JavaRuntimeInfo[] {
    return this.detected;
  }

  isCompatible(runtime: JavaRuntimeInfo, requirement: RuntimeRequirement): boolean {
    return isRuntimeCompatible(runtime, requirement);
  }

  selectFor(requirement: RuntimeRequirement): Result<JavaRuntimeInfo, LauncherError> {
    return selectRuntime(this.detected, requirement);
  }
}

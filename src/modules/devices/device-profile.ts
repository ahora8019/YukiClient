import type { DeviceProfile } from "../../contracts/devices";
import { unavailable } from "../../shared/types";

/**
 * Device profile helpers. Every field is `Available<T>` so uncollected data
 * is never rendered as a fabricated zero or empty string.
 */
export function createEmptyDeviceProfile(): DeviceProfile {
  return {
    collectedAt: null,
    model: unavailable("not-collected"),
    osFamily: unavailable("not-collected"),
    osVersion: unavailable("not-collected"),
    cpuArchitecture: unavailable("not-collected"),
    cpuCores: unavailable("not-collected"),
    totalMemoryMb: unavailable("not-collected"),
    freeMemoryMb: unavailable("not-collected"),
    gpuRenderer: unavailable("not-collected"),
    graphicsApis: unavailable("not-collected"),
  };
}

/**
 * Incremental collection merge: only fields present in `patch` are replaced,
 * so partially collected data never clobbers already known facts.
 */
export function mergeDeviceProfile(
  base: DeviceProfile,
  patch: Partial<DeviceProfile>,
): DeviceProfile {
  return {
    collectedAt: patch.collectedAt !== undefined ? patch.collectedAt : base.collectedAt,
    model: patch.model ?? base.model,
    osFamily: patch.osFamily ?? base.osFamily,
    osVersion: patch.osVersion ?? base.osVersion,
    cpuArchitecture: patch.cpuArchitecture ?? base.cpuArchitecture,
    cpuCores: patch.cpuCores ?? base.cpuCores,
    totalMemoryMb: patch.totalMemoryMb ?? base.totalMemoryMb,
    freeMemoryMb: patch.freeMemoryMb ?? base.freeMemoryMb,
    gpuRenderer: patch.gpuRenderer ?? base.gpuRenderer,
    graphicsApis: patch.graphicsApis ?? base.graphicsApis,
  };
}

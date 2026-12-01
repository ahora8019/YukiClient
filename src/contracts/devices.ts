import type { Available } from "../shared/types";

/**
 * Domain contracts: device profiling.
 *
 * Every hardware fact is wrapped in `Available<T>` so an uncollected value is
 * never confused with a real zero (e.g. free memory can legitimately be 0).
 */

/** Operating-system families the product targets (mobile first, desktop later). */
export type OsId = "android" | "ios" | "windows" | "linux" | "macos";

export interface DeviceProfile {
  /** ISO timestamp of the last successful collection, or null if never collected. */
  readonly collectedAt: string | null;
  readonly model: Available<string>;
  readonly osFamily: Available<OsId>;
  readonly osVersion: Available<string>;
  readonly cpuArchitecture: Available<string>;
  readonly cpuCores: Available<number>;
  readonly totalMemoryMb: Available<number>;
  readonly freeMemoryMb: Available<number>;
  readonly gpuRenderer: Available<string>;
  readonly graphicsApis: Available<readonly string[]>;
}

export interface DeviceCollector {
  collect(): Promise<DeviceProfile>;
}

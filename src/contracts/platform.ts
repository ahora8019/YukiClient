import type { Available } from "../shared/types";
import type { DeviceCollector } from "./devices";
import type { JavaRuntimeInfo } from "./runtime";

/**
 * Domain contracts: platform adapter.
 *
 * The shared launcher logic only talks to this interface. Android-specific
 * native integration (Kotlin modules, JNI) and future iOS integration plug in
 * behind it without contaminating shared modules.
 */

export type PlatformId = "android" | "ios" | "unknown";

export interface OsInfo {
  readonly name: PlatformId;
  readonly version: string;
  /** Android API level; irrelevant on iOS. */
  readonly apiLevel?: number;
}

export interface GraphicsCapabilities {
  readonly apis: readonly string[];
  readonly maxTextureSizeMb?: number;
}

export interface PlatformAdapter {
  readonly platformId: PlatformId;
  getOsInfo(): Promise<Available<OsInfo>>;
  getGraphicsCapabilities(): Promise<Available<GraphicsCapabilities>>;
  /** Detected runtimes; an empty list honestly means "none detected". */
  listJavaRuntimes(): Promise<readonly JavaRuntimeInfo[]>;
  getDeviceCollector(): DeviceCollector;
}

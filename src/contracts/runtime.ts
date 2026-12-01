/**
 * Domain contracts: Java runtime management.
 *
 * v0.3 defines detection/selection/configuration contracts and pure
 * compatibility logic only. No JVM is installed, launched or executed.
 */

export type RuntimeArchitecture = "arm64" | "armeabi-v7a" | "x86_64" | "x86" | "unknown";
export type RuntimeSource = "bundled" | "system" | "user-provided" | "unknown";

export interface JavaRuntimeInfo {
  readonly id: string;
  readonly majorVersion: number;
  readonly vendor: string;
  readonly architecture: RuntimeArchitecture;
  readonly source: RuntimeSource;
}

export interface RuntimeRequirement {
  /** Minimum Java major version (inclusive). */
  readonly minMajor: number;
  /** Maximum Java major version (inclusive). Optional. */
  readonly maxMajor?: number;
  /** Preferred exact major; used for tie-breaking when compatible. */
  readonly preferredMajor?: number;
}

export interface JvmConfig {
  readonly minMemoryMb: number;
  readonly maxMemoryMb: number;
  readonly extraArgs: readonly string[];
}

/**
 * Future-facing runtime manager contract (installation/execution are out of
 * scope for v0.3 and must not be faked).
 */
export interface RuntimeManager {
  detect(): Promise<readonly JavaRuntimeInfo[]>;
  validateRuntime(runtime: JavaRuntimeInfo, requirement: RuntimeRequirement): boolean;
}

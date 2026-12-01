import type { Available } from "../shared/types";

/**
 * Domain contracts: performance monitoring.
 *
 * v0.3 defines metric shapes and offline analysis only. Nothing here measures
 * live FPS/CPU/GPU — monitors are future work on the engine track.
 */

export type ThermalStatus = "nominal" | "fair" | "serious" | "critical" | "unknown";

export interface PerformanceSnapshot {
  readonly timestampMs: number;
  readonly fps: Available<number>;
  readonly frameTimeMs: Available<number>;
  readonly ramUsedMb: Available<number>;
  readonly cpuUsagePercent: Available<number>;
  readonly gpuUsagePercent: Available<number>;
  readonly thermalStatus: Available<ThermalStatus>;
}

export interface FrameStats {
  readonly sampleCount: number;
  readonly averageFps: number;
  readonly onePercentLowFps: number;
  readonly worstFps: number;
}

export type PerformancePresetName = "performance" | "balanced" | "quality";

export interface PresetRecommendation {
  readonly preset: PerformancePresetName;
  readonly reasons: readonly string[];
}

/** Future-facing monitor contract. */
export interface PerformanceMonitor {
  latest(): Promise<PerformanceSnapshot>;
}

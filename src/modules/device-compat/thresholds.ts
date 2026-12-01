import type { CompatibilityThresholds } from "../../contracts/compatibility";

/**
 * Default scoring thresholds.
 *
 * These are documented starting heuristics pending benchmark data on the
 * target devices (Galaxy A11, Redmi Note 8, Redmi 13C) — they are NOT
 * measured claims. Every value can be overridden per analysis call.
 */
export const DEFAULT_COMPATIBILITY_THRESHOLDS: CompatibilityThresholds = {
  /** Below this, even a minimal JVM + game session is unrealistic. */
  badMemoryBelowMb: 1536,
  /** At/above this, memory is no longer the bottleneck for light sessions. */
  goodMemoryFromMb: 4096,
  /** Below two usable cores, the planned runtime layer cannot be driven. */
  badCoresBelow: 2,
  /** Four cores is the practical baseline for a smooth experience. */
  goodCoresFrom: 4,
  /** 64-bit architectures supported by the planned runtime layer. */
  fullArchitectures: ["arm64-v8a", "arm64", "aarch64", "x86_64", "x64", "amd64"],
  /** Known but degraded (32-bit) architectures. */
  degradedArchitectures: ["armeabi-v7a", "armeabi", "armv7l", "x86", "i686"],
  supportedOsFamilies: ["android"],
  /** iOS runs with known platform constraints (JIT restrictions). */
  limitedOsFamilies: ["ios"],
  /** Desktop families are planned, so today's verdict stays unknown. */
  futureOsFamilies: ["windows", "linux", "macos"],
  /** Heuristic minimum major OS version per family. */
  minOsMajor: { android: 8 },
};

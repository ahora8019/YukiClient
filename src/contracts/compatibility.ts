import type { OsId } from "./devices";

/**
 * Domain contracts: device compatibility analysis.
 *
 * Pure types — the analysis engine is UI-independent and platform-neutral.
 * The compatibility score is a documented heuristic for guidance only: it is
 * NOT an FPS estimate and NOT a guarantee that Minecraft will run.
 */

export type CompatibilityLevel = "compatible" | "limited" | "unsupported" | "undetermined";

/** Per-field collection status shown to users (maps `Available<T>` reasons). */
export type DeviceFieldStatus = "available" | "unavailable" | "unsupported" | "unknown";

export type CriterionName = "cpu" | "memory" | "architecture" | "os" | "graphics";

export type CriterionVerdict = "good" | "limited" | "bad" | "unknown";

export interface CriterionResult {
  readonly criterion: CriterionName;
  readonly status: DeviceFieldStatus;
  readonly verdict: CriterionVerdict;
  readonly detail: string;
}

/**
 * All scoring thresholds are named, documented and overridable — they are
 * starting heuristics pending real benchmark data, never measured claims.
 */
export interface CompatibilityThresholds {
  /** Total RAM below this is a hard limitation (bad). */
  readonly badMemoryBelowMb: number;
  /** Total RAM at/above this counts as good. */
  readonly goodMemoryFromMb: number;
  /** CPU core count below this is a hard limitation (bad). */
  readonly badCoresBelow: number;
  /** CPU core count at/above this counts as good. */
  readonly goodCoresFrom: number;
  /** Architectures with full support in the planned runtime layer. */
  readonly fullArchitectures: readonly string[];
  /** Known but degraded architectures (e.g. 32-bit). */
  readonly degradedArchitectures: readonly string[];
  readonly supportedOsFamilies: readonly OsId[];
  /** Usable with known constraints (e.g. iOS: JIT restrictions). */
  readonly limitedOsFamilies: readonly OsId[];
  /** Planned for the future (desktop) — verdict stays unknown today. */
  readonly futureOsFamilies: readonly OsId[];
  /** Heuristic minimum major OS version per family. */
  readonly minOsMajor: Readonly<Partial<Record<OsId, number>>>;
}

export interface CompatibilityReport {
  /** 0-100 heuristic over known criteria; null when essential data is missing. */
  readonly score: number | null;
  readonly level: CompatibilityLevel;
  readonly strengths: readonly string[];
  readonly limitations: readonly string[];
  readonly warnings: readonly string[];
  readonly missingInformation: readonly string[];
  readonly recommendations: readonly string[];
  readonly criteria: readonly CriterionResult[];
  /** The exact thresholds used (echoed for transparency). */
  readonly thresholds: CompatibilityThresholds;
  readonly collectedAt: string | null;
}

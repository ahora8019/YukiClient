import type {
  CompatibilityReport,
  CompatibilityThresholds,
  CriterionResult,
  DeviceFieldStatus,
} from "../../contracts/compatibility";
import type { DeviceProfile, OsId } from "../../contracts/devices";
import { type Available } from "../../shared/types";
import { DEFAULT_COMPATIBILITY_THRESHOLDS } from "./thresholds";

/**
 * UI-independent device compatibility analysis.
 *
 * Purity rules: no UI, no platform APIs, no I/O — the caller injects a
 * collected `DeviceProfile` (real device data or test fixtures). The score
 * is a weighted heuristic over KNOWN criteria only: it is NOT an FPS
 * estimate and NOT a guarantee that Minecraft will launch.
 */

/** Criteria without which no definitive score may be issued. */
const ESSENTIAL_CRITERIA = ["cpu", "memory", "architecture"] as const;

/** Documented scoring weights (sum of all five = 100). */
const CRITERION_WEIGHTS = {
  memory: 35,
  cpu: 25,
  architecture: 20,
  os: 10,
  graphics: 10,
} as const;

const KNOWN_PROFILE_FIELDS = [
  "model",
  "osFamily",
  "osVersion",
  "cpuArchitecture",
  "cpuCores",
  "totalMemoryMb",
  "freeMemoryMb",
  "gpuRenderer",
  "graphicsApis",
] as const;

/** Maps `Available<T>` reasons to the user-facing four-state model. */
export function fieldStatus(value: Available<unknown>): DeviceFieldStatus {
  if (value.available) return "available";
  switch (value.reason) {
    case "unsupported":
      return "unsupported";
    case "permission-denied":
      return "unavailable";
    default:
      return "unknown"; // not-collected | error
  }
}

function verdictScore(verdict: CriterionResult["verdict"]): number | null {
  switch (verdict) {
    case "good":
      return 1;
    case "limited":
      return 0.5;
    case "bad":
      return 0;
    default:
      return null;
  }
}

function parseMajor(version: string): number | null {
  const match = /^(\d+)/.exec(version.trim());
  return match?.[1] !== undefined ? Number(match[1]) : null;
}

/** Human-readable OS names for report details. */
const OS_DISPLAY: Readonly<Record<OsId, string>> = {
  android: "Android",
  ios: "iOS",
  windows: "Windows",
  linux: "Linux",
  macos: "macOS",
};

function memoryCriterion(
  memoryMb: Available<number>,
  t: CompatibilityThresholds,
): CriterionResult {
  const status = fieldStatus(memoryMb);
  if (!memoryMb.available) {
    return { criterion: "memory", status, verdict: "unknown", detail: "Total RAM unknown" };
  }
  const mb = memoryMb.value;
  if (!Number.isFinite(mb) || mb <= 0) {
    return {
      criterion: "memory",
      status: "unknown",
      verdict: "unknown",
      detail: "Total RAM value is invalid",
    };
  }
  if (mb < t.badMemoryBelowMb) {
    return {
      criterion: "memory",
      status,
      verdict: "bad",
      detail: `Total RAM ${mb} MB is below the minimum ${t.badMemoryBelowMb} MB`,
    };
  }
  if (mb < t.goodMemoryFromMb) {
    return {
      criterion: "memory",
      status,
      verdict: "limited",
      detail: `Total RAM ${mb} MB is below the recommended ${t.goodMemoryFromMb} MB`,
    };
  }
  return { criterion: "memory", status, verdict: "good", detail: `${mb} MB total RAM` };
}

function cpuCriterion(cores: Available<number>, t: CompatibilityThresholds): CriterionResult {
  const status = fieldStatus(cores);
  if (!cores.available) {
    return { criterion: "cpu", status, verdict: "unknown", detail: "CPU core count unknown" };
  }
  const count = cores.value;
  if (!Number.isSafeInteger(count) || count <= 0) {
    return {
      criterion: "cpu",
      status: "unknown",
      verdict: "unknown",
      detail: "CPU core count is invalid",
    };
  }
  if (count < t.badCoresBelow) {
    return {
      criterion: "cpu",
      status,
      verdict: "bad",
      detail: `${count} CPU cores is below the minimum ${t.badCoresBelow}`,
    };
  }
  if (count < t.goodCoresFrom) {
    return {
      criterion: "cpu",
      status,
      verdict: "limited",
      detail: `${count} CPU cores is below the recommended ${t.goodCoresFrom}`,
    };
  }
  return { criterion: "cpu", status, verdict: "good", detail: `${count} CPU cores` };
}

function architectureCriterion(
  arch: Available<string>,
  t: CompatibilityThresholds,
): CriterionResult {
  const status = fieldStatus(arch);
  if (!arch.available) {
    return {
      criterion: "architecture",
      status,
      verdict: "unknown",
      detail: "CPU architecture unknown",
    };
  }
  const id = arch.value.trim().toLowerCase();
  if (id.length === 0) {
    return {
      criterion: "architecture",
      status: "unknown",
      verdict: "unknown",
      detail: "CPU architecture is invalid",
    };
  }
  if (t.fullArchitectures.some((known) => known.toLowerCase() === id)) {
    return {
      criterion: "architecture",
      status,
      verdict: "good",
      detail: `${arch.value} architecture`,
    };
  }
  if (t.degradedArchitectures.some((known) => known.toLowerCase() === id)) {
    return {
      criterion: "architecture",
      status,
      verdict: "limited",
      detail: `CPU architecture "${arch.value}" is degraded (32-bit)`,
    };
  }
  return {
    criterion: "architecture",
    status,
    verdict: "bad",
    detail: `CPU architecture "${arch.value}" is not supported by the planned runtime layer`,
  };
}

function osCriterion(
  osFamily: Available<OsId>,
  osVersion: Available<string>,
  t: CompatibilityThresholds,
): CriterionResult {
  const status = fieldStatus(osFamily);
  if (!osFamily.available) {
    return { criterion: "os", status, verdict: "unknown", detail: "Operating system unknown" };
  }
  const family = osFamily.value;
  const familyName = OS_DISPLAY[family];
  if (t.limitedOsFamilies.includes(family)) {
    return {
      criterion: "os",
      status,
      verdict: "limited",
      detail: `${familyName} applies JIT restrictions to the planned runtime path`,
    };
  }
  if (t.futureOsFamilies.includes(family)) {
    return {
      criterion: "os",
      status,
      verdict: "unknown",
      detail: `${familyName} support is planned for a future release`,
    };
  }
  if (!t.supportedOsFamilies.includes(family)) {
    return {
      criterion: "os",
      status,
      verdict: "bad",
      detail: `Operating system "${familyName}" is not supported`,
    };
  }

  const floor = t.minOsMajor[family];
  const versionText = osVersion.available ? osVersion.value : "unknown";
  if (osVersion.available && floor !== undefined) {
    const major = parseMajor(osVersion.value);
    if (major === null) {
      return {
        criterion: "os",
        status: "unknown",
        verdict: "unknown",
        detail: `${familyName} version "${versionText}" could not be parsed`,
      };
    }
    if (major < floor) {
      return {
        criterion: "os",
        status,
        verdict: "limited",
        detail: `${familyName} ${versionText} is below the recommended major version ${floor}`,
      };
    }
  }
  return {
    criterion: "os",
    status: fieldStatus(osVersion),
    verdict: "good",
    detail: `${familyName} ${versionText}`,
  };
}

function graphicsCriterion(
  gpuRenderer: Available<string>,
  t: CompatibilityThresholds,
): CriterionResult {
  const status = fieldStatus(gpuRenderer);
  if (!gpuRenderer.available) {
    return {
      criterion: "graphics",
      status,
      verdict: "unknown",
      detail: "Graphics capability unknown",
    };
  }
  const renderer = gpuRenderer.value.trim();
  if (renderer.length === 0 || /^(unknown|unavailable|not collected|n\\/a)$/i.test(renderer)) {
    return {
      criterion: "graphics",
      status: "unknown",
      verdict: "unknown",
      detail: "Graphics renderer value is not usable",
    };
  }
  void t; // Reserved for future GPU-specific thresholds.
  return { criterion: "graphics", status, verdict: "good", detail: `GPU: ${renderer}` };
}

export function analyzeDeviceCompatibility(
  profile: DeviceProfile,
  thresholds: CompatibilityThresholds = DEFAULT_COMPATIBILITY_THRESHOLDS,
): CompatibilityReport {
  const criteria: CriterionResult[] = [
    memoryCriterion(profile.totalMemoryMb, thresholds),
    cpuCriterion(profile.cpuCores, thresholds),
    architectureCriterion(profile.cpuArchitecture, thresholds),
    osCriterion(profile.osFamily, profile.osVersion, thresholds),
    graphicsCriterion(profile.gpuRenderer, thresholds),
  ];

  const byName = new Map(criteria.map((c) => [c.criterion, c]));
  const essentialKnown = ESSENTIAL_CRITERIA.every(
    (name) => byName.get(name)?.verdict !== "unknown",
  );

  // Score: weighted mean over KNOWN criteria only; null without essential data.
  let score: number | null = null;
  if (essentialKnown) {
    let weighted = 0;
    let base = 0;
    for (const c of criteria) {
      const value = verdictScore(c.verdict);
      if (value === null) continue;
      const weight = CRITERION_WEIGHTS[c.criterion];
      weighted += weight * value;
      base += weight;
    }
    score = base > 0 ? Math.round((100 * weighted) / base) : null;
  }

  // Level: hard facts dominate, then limited, then data completeness.
  let level: CompatibilityReport["level"];
  if (
    ESSENTIAL_CRITERIA.some((name) => byName.get(name)?.verdict === "bad") ||
    byName.get("os")?.verdict === "bad"
  ) {
    level = "unsupported";
  } else if (!essentialKnown) {
    level = "undetermined";
  } else if (criteria.some((c) => c.verdict === "limited")) {
    level = "limited";
  } else if (byName.get("os")?.verdict === "unknown") {
    level = "undetermined";
  } else {
    level = "compatible";
  }

  const strengths = criteria.filter((c) => c.verdict === "good").map((c) => c.detail);
  const limitations = criteria
    .filter((c) => c.verdict === "limited" || c.verdict === "bad")
    .map((c) => c.detail);

  const missingInformation = KNOWN_PROFILE_FIELDS.filter(
    (field) => fieldStatus(profile[field]) !== "available",
  );

  const warnings: string[] = [];
  if (byName.get("graphics")?.verdict === "unknown") {
    warnings.push("Graphics capability unknown — rendering performance cannot be judged.");
  }
  if (score === null) {
    warnings.push("Essential hardware data is missing; no definitive score is provided.");
  } else if (missingInformation.length > 0) {
    warnings.push("Score is computed over known criteria only and excludes unknown fields.");
  }

  const recommendations: string[] = [];
  const memory = byName.get("memory");
  if (memory?.verdict === "bad") {
    recommendations.push("Device memory is below the practical minimum for the runtime layer.");
  } else if (memory?.verdict === "limited") {
    recommendations.push("Close background apps and prefer the Performance preset to reduce memory pressure.");
  }
  const cpu = byName.get("cpu");
  if (cpu?.verdict === "bad") {
    recommendations.push("CPU core count is below the practical minimum for the runtime layer.");
  } else if (cpu?.verdict === "limited") {
    recommendations.push("Prefer the Performance preset; avoid heavy mod packs on this CPU.");
  }
  const arch = byName.get("architecture");
  if (arch?.verdict === "bad") {
    recommendations.push("Use a device with a supported 64-bit architecture (arm64 or x86_64).");
  } else if (arch?.verdict === "limited") {
    recommendations.push("A 64-bit device is recommended for the planned runtime layer.");
  }
  const os = byName.get("os");
  if (os?.verdict === "limited") {
    recommendations.push("Update the operating system to a newer version when possible.");
  } else if (os?.verdict === "unknown" && os.status === "available") {
    recommendations.push("Desktop platform support is planned; the mobile analysis does not apply.");
  }
  if (missingInformation.length > 0) {
    recommendations.push("Connect the native device-info adapter to collect missing hardware data.");
  }
  if (level === "undetermined" && recommendations.length === 0) {
    recommendations.push("Assessment stays undetermined until essential hardware data is available.");
  }

  return {
    score,
    level,
    strengths,
    limitations,
    warnings,
    missingInformation,
    recommendations,
    criteria,
    thresholds,
    collectedAt: profile.collectedAt,
  };
}

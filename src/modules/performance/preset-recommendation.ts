import type { PresetRecommendation } from "../../contracts/performance";
import type { Available } from "../../shared/types";

/**
 * Heuristic performance-preset recommendation from collected hardware facts.
 *
 * Thresholds are documented starting points pending benchmark data — they are
 * NOT measured claims about any device. Missing hardware data always yields
 * "balanced" with an explicit reason, never a guess based on zeros.
 */
export const QUALITY_MIN_MEMORY_MB = 4096;
export const QUALITY_MIN_CORES = 6;
export const LOW_MAX_MEMORY_MB = 2048;
export const LOW_MAX_CORES = 4;

export interface HardwareFacts {
  readonly totalMemoryMb: Available<number>;
  readonly cpuCores: Available<number>;
}

export function recommendPreset(facts: HardwareFacts): PresetRecommendation {
  const memory = facts.totalMemoryMb;
  const cores = facts.cpuCores;

  if (!memory.available || !cores.available) {
    const reasons: string[] = [];
    if (!memory.available) {
      reasons.push(`insufficient hardware data: totalMemoryMb is ${memory.reason}`);
    }
    if (!cores.available) {
      reasons.push(`insufficient hardware data: cpuCores is ${cores.reason}`);
    }
    return { preset: "balanced", reasons };
  }

  const memoryMb = memory.value;
  const coreCount = cores.value;

  if (memoryMb >= QUALITY_MIN_MEMORY_MB && coreCount >= QUALITY_MIN_CORES) {
    return {
      preset: "quality",
      reasons: [
        `totalMemoryMb ${memoryMb} >= ${QUALITY_MIN_MEMORY_MB}`,
        `cpuCores ${coreCount} >= ${QUALITY_MIN_CORES}`,
      ],
    };
  }

  if (memoryMb <= LOW_MAX_MEMORY_MB) {
    return {
      preset: "performance",
      reasons: [`totalMemoryMb ${memoryMb} <= ${LOW_MAX_MEMORY_MB}`],
    };
  }
  if (coreCount <= LOW_MAX_CORES) {
    return {
      preset: "performance",
      reasons: [`cpuCores ${coreCount} <= ${LOW_MAX_CORES}`],
    };
  }

  return {
    preset: "balanced",
    reasons: ["hardware between performance and quality thresholds"],
  };
}

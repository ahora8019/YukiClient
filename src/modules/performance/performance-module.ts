import type { FrameStats, PresetRecommendation } from "../../contracts/performance";
import type { LauncherModule, ModuleContext, ModuleDescriptor } from "../../core/contracts/module";
import type { Result } from "../../shared/types";
import type { ValidationError } from "../../core/errors/launcher-error";
import type { HardwareFacts } from "./preset-recommendation";
import { summarizeFrameStats } from "./frame-stats";
import { recommendPreset } from "./preset-recommendation";

/**
 * Performance module: offline analysis (frame stats, preset recommendations).
 * Live monitoring (FPS/CPU/GPU/thermal) belongs to the future engine track —
 * this module deliberately measures nothing at runtime.
 */
export class PerformanceModule implements LauncherModule {
  readonly descriptor: ModuleDescriptor = {
    id: "performance",
    version: "1.0.0",
    dependencies: [],
  };

  async initialize(_context: ModuleContext): Promise<void> {
    // Stateless analysis service; nothing to initialize yet.
  }

  frameStats(fpsSamples: readonly number[]): Result<FrameStats, readonly ValidationError[]> {
    return summarizeFrameStats(fpsSamples);
  }

  recommend(facts: HardwareFacts): PresetRecommendation {
    return recommendPreset(facts);
  }
}

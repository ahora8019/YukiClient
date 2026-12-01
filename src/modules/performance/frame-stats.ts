import type { FrameStats } from "../../contracts/performance";
import { err, ok, type Result } from "../../shared/types";
import { makeValidationError, type ValidationError } from "../../core/errors/launcher-error";

/**
 * Offline frame statistics from caller-provided FPS samples.
 *
 * `onePercentLowFps` is the mean of the lowest ceil(n * 0.01) samples (at
 * least one) — the standard "1% low" definition. Nothing here measures live
 * frames; sampling is future engine work.
 */
export function summarizeFrameStats(
  fpsSamples: readonly number[],
): Result<FrameStats, readonly ValidationError[]> {
  if (fpsSamples.length === 0) {
    return err([makeValidationError("fpsSamples", "must not be empty")]);
  }
  if (!fpsSamples.every((sample) => Number.isFinite(sample) && sample > 0)) {
    return err([makeValidationError("fpsSamples", "must contain positive finite numbers")]);
  }

  const sorted = [...fpsSamples].sort((a, b) => a - b);
  const worstFps = sorted[0];
  if (worstFps === undefined) {
    return err([makeValidationError("fpsSamples", "must not be empty")]);
  }
  const total = sorted.reduce((sum, sample) => sum + sample, 0);
  const lowCount = Math.max(1, Math.ceil(sorted.length * 0.01));
  const lowSum = sorted.slice(0, lowCount).reduce((sum, sample) => sum + sample, 0);

  return ok({
    sampleCount: sorted.length,
    averageFps: total / sorted.length,
    onePercentLowFps: lowSum / lowCount,
    worstFps,
  });
}

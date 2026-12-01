import { summarizeFrameStats } from "./frame-stats";

describe("summarizeFrameStats", () => {
  it("computes average, worst and 1% low fps", () => {
    const samples = [60, 60, 58, 30, 59];
    const result = summarizeFrameStats(samples);

    expect(result.ok).toBe(true);
    if (result.ok) {
      const stats = result.value;
      expect(stats.sampleCount).toBe(5);
      expect(stats.averageFps).toBeCloseTo(53.4, 5);
      expect(stats.worstFps).toBe(30);
      // ceil(5 * 0.01) = 1 lowest sample.
      expect(stats.onePercentLowFps).toBe(30);
    }
  });

  it("averages the lowest 1% bucket for larger sample sets", () => {
    const samples = Array.from({ length: 100 }, (_, i) => (i < 3 ? 20 + i : 100));
    const result = summarizeFrameStats(samples);
    if (result.ok) {
      // ceil(100 * 0.01) = 1 -> only the single lowest sample.
      expect(result.value.onePercentLowFps).toBe(20);
    } else {
      throw new Error("expected stats");
    }

    const big = [...Array.from({ length: 200 }, () => 120), 10, 20, 30, 40];
    const bigResult = summarizeFrameStats(big);
    if (bigResult.ok) {
      // ceil(204 * 0.01) = 3 -> mean of the three lowest (10, 20, 30).
      expect(bigResult.value.onePercentLowFps).toBeCloseTo(20, 5);
    } else {
      throw new Error("expected stats");
    }
  });

  it("handles a single sample", () => {
    const result = summarizeFrameStats([42]);
    if (result.ok) {
      expect(result.value.averageFps).toBe(42);
      expect(result.value.onePercentLowFps).toBe(42);
      expect(result.value.worstFps).toBe(42);
    } else {
      throw new Error("expected stats");
    }
  });

  it("rejects empty, non-positive and non-finite samples", () => {
    expect(summarizeFrameStats([]).ok).toBe(false);
    expect(summarizeFrameStats([60, 0]).ok).toBe(false);
    expect(summarizeFrameStats([60, -5]).ok).toBe(false);
    expect(summarizeFrameStats([60, Number.NaN]).ok).toBe(false);
    expect(summarizeFrameStats([Number.POSITIVE_INFINITY]).ok).toBe(false);
  });
});

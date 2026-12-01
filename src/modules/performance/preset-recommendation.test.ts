import { available, unavailable } from "../../shared/types";
import { recommendPreset } from "./preset-recommendation";

describe("recommendPreset", () => {
  it("recommends quality for strong hardware", () => {
    const result = recommendPreset({ totalMemoryMb: available(6144), cpuCores: available(8) });
    expect(result.preset).toBe("quality");
    expect(result.reasons.length).toBeGreaterThan(0);
  });

  it("recommends performance for weak hardware", () => {
    const lowMemory = recommendPreset({ totalMemoryMb: available(2048), cpuCores: available(8) });
    expect(lowMemory.preset).toBe("performance");

    const lowCores = recommendPreset({ totalMemoryMb: available(6144), cpuCores: available(4) });
    expect(lowCores.preset).toBe("performance");
  });

  it("recommends balanced for middle-class hardware", () => {
    const result = recommendPreset({ totalMemoryMb: available(3072), cpuCores: available(6) });
    expect(result.preset).toBe("balanced");
  });

  it("treats quality boundaries as inclusive", () => {
    const result = recommendPreset({ totalMemoryMb: available(4096), cpuCores: available(6) });
    expect(result.preset).toBe("quality");
  });

  it("falls back to balanced and explains when hardware data is missing", () => {
    const result = recommendPreset({
      totalMemoryMb: unavailable("not-collected"),
      cpuCores: available(8),
    });
    expect(result.preset).toBe("balanced");
    expect(result.reasons).toContain("insufficient hardware data: totalMemoryMb is not-collected");
  });

  it("never treats unavailable memory as zero", () => {
    const result = recommendPreset({
      totalMemoryMb: unavailable("not-collected"),
      cpuCores: unavailable("error"),
    });
    expect(result.preset).toBe("balanced");
    expect(result.reasons).toHaveLength(2);
  });
});

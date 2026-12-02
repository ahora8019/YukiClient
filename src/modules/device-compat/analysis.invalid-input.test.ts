import { available } from "../../shared/types";
import { createEmptyDeviceProfile } from "../devices/device-profile";
import { analyzeDeviceCompatibility } from "./analysis";

function validProfile() {
  return {
    ...createEmptyDeviceProfile(),
    osFamily: available("android" as const),
    osVersion: available("12"),
    cpuArchitecture: available("arm64-v8a"),
    cpuCores: available(8),
    totalMemoryMb: available(6144),
    gpuRenderer: available("Adreno 640"),
  };
}

describe("analyzeDeviceCompatibility rejects malformed collected facts", () => {
  it("does not treat NaN CPU core count as a good CPU", () => {
    const report = analyzeDeviceCompatibility({
      ...validProfile(),
      cpuCores: available(Number.NaN),
    });

    expect(report.criteria.find((item) => item.criterion === "cpu")?.verdict).toBe("unknown");
    expect(report.score).toBeNull();
    expect(report.level).toBe("undetermined");
  });

  it("does not treat non-positive total memory as a valid hardware fact", () => {
    const report = analyzeDeviceCompatibility({
      ...validProfile(),
      totalMemoryMb: available(-1024),
    });

    expect(report.criteria.find((item) => item.criterion === "memory")?.verdict).toBe("unknown");
    expect(report.score).toBeNull();
    expect(report.level).toBe("undetermined");
  });

  it("does not treat an empty or placeholder GPU renderer as known graphics support", () => {
    const report = analyzeDeviceCompatibility({
      ...validProfile(),
      gpuRenderer: available("unknown"),
    });

    expect(report.criteria.find((item) => item.criterion === "graphics")?.verdict).toBe("unknown");
    expect(report.warnings.join(" ")).toMatch(/Graphics capability unknown/i);
  });

  it("does not classify an unparseable Android version as a good OS", () => {
    const report = analyzeDeviceCompatibility({
      ...validProfile(),
      osVersion: available("unknown"),
    });

    expect(report.criteria.find((item) => item.criterion === "os")?.verdict).toBe("unknown");
    expect(report.level).toBe("undetermined");
  });
});

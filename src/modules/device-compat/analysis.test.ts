import type { DeviceProfile, OsId } from "../../contracts/devices";
import { available, unavailable, type Available } from "../../shared/types";
import { createEmptyDeviceProfile } from "../devices/device-profile";
import { analyzeDeviceCompatibility, fieldStatus } from "./analysis";
import { DEFAULT_COMPATIBILITY_THRESHOLDS } from "./thresholds";

function profile(overrides: Partial<DeviceProfile>): DeviceProfile {
  return {
    ...createEmptyDeviceProfile(),
    collectedAt: "2026-12-01T00:00:00.000Z",
    ...overrides,
  };
}

function goodMobile(extra: Partial<DeviceProfile> = {}): DeviceProfile {
  return profile({
    model: available("Test Device"),
    osFamily: available<OsId>("android"),
    osVersion: available("12"),
    cpuArchitecture: available("arm64-v8a"),
    cpuCores: available(8),
    totalMemoryMb: available(6144),
    freeMemoryMb: available(2048),
    ...extra,
  });
}

describe("fieldStatus mapping (Available -> user-facing status)", () => {
  it("maps collected, unsupported, denied and uncollected distinctly", () => {
    expect(fieldStatus(available(1))).toBe("available");
    expect(fieldStatus(unavailable("unsupported"))).toBe("unsupported");
    expect(fieldStatus(unavailable("permission-denied"))).toBe("unavailable");
    expect(fieldStatus(unavailable("not-collected"))).toBe("unknown");
    expect(fieldStatus(unavailable("error"))).toBe("unknown");
  });
});

describe("analyzeDeviceCompatibility", () => {
  it("low-end device: limited level with memory and cpu limitations", () => {
    const report = analyzeDeviceCompatibility(
      profile({
        osFamily: available<OsId>("android"),
        osVersion: available("10"),
        cpuArchitecture: available("arm64-v8a"),
        cpuCores: available(2),
        totalMemoryMb: available(2048),
      }),
    );

    expect(report.level).toBe("limited");
    expect(report.score).not.toBeNull();
    expect(report.limitations.join(" ")).toMatch(/2048/);
    expect(report.limitations.join(" ")).toMatch(/2 CPU/);
    expect(report.recommendations.length).toBeGreaterThan(0);
  });

  it("mid-range device: compatible with a complete known-criteria score", () => {
    const report = analyzeDeviceCompatibility(
      profile({
        osFamily: available<OsId>("android"),
        osVersion: available("12"),
        cpuArchitecture: available("arm64-v8a"),
        cpuCores: available(4),
        totalMemoryMb: available(4096),
      }),
    );

    expect(report.level).toBe("compatible");
    expect(report.score).toBeGreaterThanOrEqual(0);
    expect(report.score).toBeLessThanOrEqual(100);
  });

  it("high-end device: compatible, strong score, strengths listed", () => {
    const report = analyzeDeviceCompatibility(
      goodMobile({
        gpuRenderer: available("Mali-G57"),
        graphicsApis: available<readonly string[]>(["vulkan-1.1", "gles-3.2"]),
      }),
    );

    expect(report.level).toBe("compatible");
    expect(report.score).toBe(100);
    expect(report.strengths.length).toBeGreaterThan(0);
    expect(report.missingInformation).toEqual([]);
  });

  it("missing CPU information: no definitive score, undetermined level", () => {
    const report = analyzeDeviceCompatibility(
      goodMobile({ cpuCores: unavailable("not-collected") }),
    );

    expect(report.level).toBe("undetermined");
    expect(report.score).toBeNull();
    expect(report.missingInformation).toContain("cpuCores");
  });

  it("missing RAM information: no definitive score, undetermined level", () => {
    const report = analyzeDeviceCompatibility(
      goodMobile({ totalMemoryMb: unavailable("error") }),
    );

    expect(report.level).toBe("undetermined");
    expect(report.score).toBeNull();
    expect(report.missingInformation).toContain("totalMemoryMb");
  });

  it("unknown GPU: does not block analysis but is reported honestly", () => {
    const report = analyzeDeviceCompatibility(
      goodMobile({
        osVersion: available("12"),
        gpuRenderer: unavailable("not-collected"),
      }),
    );

    expect(report.level).toBe("compatible");
    expect(report.score).not.toBeNull();
    expect(report.missingInformation).toContain("gpuRenderer");
    expect(report.warnings.join(" ")).toMatch(/graphics/i);
  });

  it("unsupported architecture: hard unsupported level with guidance", () => {
    const report = analyzeDeviceCompatibility(
      profile({
        osFamily: available<OsId>("android"),
        osVersion: available("10"),
        cpuArchitecture: available("mips"),
        cpuCores: available(8),
        totalMemoryMb: available(8192),
      }),
    );

    expect(report.level).toBe("unsupported");
    expect(report.limitations.join(" ")).toMatch(/mips/);
    expect(report.recommendations.length).toBeGreaterThan(0);
  });

  it("degraded 32-bit architecture caps the level at limited", () => {
    const report = analyzeDeviceCompatibility(
      profile({
        osFamily: available<OsId>("android"),
        osVersion: available("10"),
        cpuArchitecture: available("armeabi-v7a"),
        cpuCores: available(8),
        totalMemoryMb: available(8192),
      }),
    );

    expect(report.level).toBe("limited");
  });

  it("incomplete device profile: undetermined, everything missing is listed", () => {
    const report = analyzeDeviceCompatibility(createEmptyDeviceProfile());

    expect(report.level).toBe("undetermined");
    expect(report.score).toBeNull();
    expect(report.missingInformation).toContain("cpuCores");
    expect(report.missingInformation).toContain("totalMemoryMb");
    expect(report.missingInformation).toContain("cpuArchitecture");
    expect(report.recommendations.join(" ")).toMatch(/native/i);
  });

  it("iOS family is honestly limited (JIT constraints), desktop families undetermined", () => {
    const ios = analyzeDeviceCompatibility(
      goodMobile({ osFamily: available<OsId>("ios"), osVersion: available("17.4") }),
    );
    expect(ios.level).toBe("limited");
    expect(ios.limitations.join(" ")).toMatch(/iOS/);

    const desktop = analyzeDeviceCompatibility(
      goodMobile({ osFamily: available<OsId>("windows"), osVersion: available("11") }),
    );
    expect(desktop.level).toBe("undetermined");
  });

  it("honours overridden thresholds (configurable scoring)", () => {
    const report = analyzeDeviceCompatibility(goodMobile({ cpuCores: available(4) }), {
      ...DEFAULT_COMPATIBILITY_THRESHOLDS,
      goodCoresFrom: 6,
    });

    expect(report.level).toBe("limited");
    expect(report.thresholds.goodCoresFrom).toBe(6);
  });

  it("low OS version below the documented floor is a limitation", () => {
    const report = analyzeDeviceCompatibility(
      goodMobile({ osVersion: available("7.1") }),
    );

    expect(report.level).toBe("limited");
    expect(report.limitations.join(" ")).toMatch(/Android 7/);
  });
});

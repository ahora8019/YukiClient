import type { DeviceCollector, DeviceProfile } from "../contracts/devices";
import { available, unavailable } from "../shared/types";
import { createEmptyDeviceProfile } from "../modules/devices/device-profile";
import { createDeviceCompatService } from "./deviceCompat";

function fixtureCollector(profile: DeviceProfile): DeviceCollector {
  return { collect: async () => profile };
}

describe("createDeviceCompatService (injectable device data)", () => {
  it("analyzes whatever the injected collector reports (test fixtures work)", async () => {
    const fixture: DeviceProfile = {
      ...createEmptyDeviceProfile(),
      collectedAt: "2026-12-01T00:00:00.000Z",
      osFamily: available("android"),
      osVersion: available("12"),
      cpuArchitecture: available("arm64-v8a"),
      cpuCores: available(2),
      totalMemoryMb: available(2048),
    };

    const service = createDeviceCompatService(fixtureCollector(fixture));
    const snapshot = await service.refresh();

    expect(snapshot.profile).toEqual(fixture);
    expect(snapshot.report.level).toBe("limited");
    expect(snapshot.report.collectedAt).toBe("2026-12-01T00:00:00.000Z");
  });

  it("accepts any DeviceCollector implementation (abstraction over platforms)", async () => {
    const empty = createDeviceCompatService(fixtureCollector(createEmptyDeviceProfile()));
    const snapshot = await empty.refresh();

    expect(snapshot.report.level).toBe("undetermined");
    expect(snapshot.report.score).toBeNull();
    expect(snapshot.report.missingInformation.length).toBeGreaterThan(0);
  });

  it("propagates collector failures explicitly (no silent swallow)", async () => {
    const failing: DeviceCollector = {
      collect: async () => {
        throw new Error("collector crashed");
      },
    };

    const service = createDeviceCompatService(failing);
    await expect(service.refresh()).rejects.toThrow("collector crashed");
  });

  it("uses overridden thresholds when provided", async () => {
    const profile: DeviceProfile = {
      ...createEmptyDeviceProfile(),
      collectedAt: null,
      osFamily: available("android"),
      osVersion: available("12"),
      cpuArchitecture: available("arm64-v8a"),
      cpuCores: available(4),
      totalMemoryMb: available(6144),
    };

    const service = createDeviceCompatService(fixtureCollector(profile), {
      badMemoryBelowMb: 1,
      goodMemoryFromMb: 4096,
      badCoresBelow: 1,
      goodCoresFrom: 8,
      fullArchitectures: ["arm64-v8a"],
      degradedArchitectures: [],
      supportedOsFamilies: ["android"],
      limitedOsFamilies: [],
      futureOsFamilies: [],
      minOsMajor: {},
    });
    const snapshot = await service.refresh();

    expect(snapshot.report.level).toBe("limited");
    expect(snapshot.report.thresholds.goodCoresFrom).toBe(8);
    expect(unavailable("not-collected").available).toBe(false);
  });
});

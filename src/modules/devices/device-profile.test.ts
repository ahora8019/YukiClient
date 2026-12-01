import { available, unavailable } from "../../shared/types";
import { createEmptyDeviceProfile, mergeDeviceProfile } from "./device-profile";

describe("device profile availability", () => {
  it("creates a fully uncollected profile — never zeros", () => {
    const profile = createEmptyDeviceProfile();
    expect(profile.collectedAt).toBeNull();
    for (const value of [
      profile.model,
      profile.cpuCores,
      profile.totalMemoryMb,
      profile.freeMemoryMb,
      profile.gpuRenderer,
    ]) {
      expect(value.available).toBe(false);
    }
    if (!profile.freeMemoryMb.available) {
      expect(profile.freeMemoryMb.reason).toBe("not-collected");
    }
  });

  it("keeps a real zero distinct from unavailable data", () => {
    const base = createEmptyDeviceProfile();
    const merged = mergeDeviceProfile(base, {
      freeMemoryMb: available(0),
    });

    expect(merged.freeMemoryMb).toEqual({ available: true, value: 0 });
    expect(merged.totalMemoryMb.available).toBe(false);
  });

  it("merges partial collections without clobbering untouched fields", () => {
    const base = createEmptyDeviceProfile();
    const first = mergeDeviceProfile(base, {
      model: available("SM-A115F"),
      cpuCores: available(8),
    });
    const second = mergeDeviceProfile(first, {
      cpuCores: available(4),
      totalMemoryMb: available(2048),
      collectedAt: "2026-12-01T00:00:00.000Z",
    });

    expect(second.model).toEqual({ available: true, value: "SM-A115F" });
    expect(second.cpuCores).toEqual({ available: true, value: 4 });
    expect(second.totalMemoryMb).toEqual({ available: true, value: 2048 });
    expect(second.collectedAt).toBe("2026-12-01T00:00:00.000Z");
  });

  it("can record why a capability is unavailable", () => {
    const merged = mergeDeviceProfile(createEmptyDeviceProfile(), {
      gpuRenderer: unavailable("unsupported"),
    });
    if (!merged.gpuRenderer.available) {
      expect(merged.gpuRenderer.reason).toBe("unsupported");
    } else {
      throw new Error("expected unavailable gpu renderer");
    }
  });
});

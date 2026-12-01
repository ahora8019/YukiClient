import { available } from "../shared/types";
import { mapPlatformToProfile } from "./rn-device-mapping";

describe("mapPlatformToProfile (pure platform snapshot mapping)", () => {
  it("collects the facts React Native genuinely reports and nothing more", () => {
    const profile = mapPlatformToProfile(
      {
        osFamily: "android",
        osVersion: "13",
        model: "Samsung SM-A115F",
      },
      "2026-12-01T00:00:00.000Z",
    );

    expect(profile.collectedAt).toBe("2026-12-01T00:00:00.000Z");
    expect(profile.osFamily).toEqual(available("android"));
    expect(profile.osVersion).toEqual(available("13"));
    expect(profile.model).toEqual(available("Samsung SM-A115F"));
    // Hardware facts RN core cannot observe stay honestly uncollected —
    // they must come from the future native adapter, never be fabricated.
    expect(profile.cpuCores.available).toBe(false);
    expect(profile.totalMemoryMb.available).toBe(false);
    expect(profile.gpuRenderer.available).toBe(false);
    expect(profile.cpuArchitecture.available).toBe(false);
  });

  it("reports missing platform facts as not-collected, not empty values", () => {
    const profile = mapPlatformToProfile(
      { osFamily: "ios", osVersion: null, model: null },
      null,
    );

    expect(profile.collectedAt).toBeNull();
    expect(profile.osFamily).toEqual(available("ios"));
    if (!profile.model.available) {
      expect(profile.model.reason).toBe("not-collected");
    } else {
      throw new Error("expected an uncollected model");
    }
    expect(profile.osVersion.available).toBe(false);
  });
});

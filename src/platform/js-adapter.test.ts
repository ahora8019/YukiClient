import { createEmptyDeviceProfile } from "../modules/devices/device-profile";
import { JsPlatformAdapter } from "./js-adapter";

describe("JsPlatformAdapter", () => {
  it("reports platform identity honestly (unknown unless the host states one)", () => {
    expect(new JsPlatformAdapter().platformId).toBe("unknown");
    expect(new JsPlatformAdapter("android").platformId).toBe("android");
  });

  it("returns unavailable OS and graphics capabilities — never fabricated values", async () => {
    const adapter = new JsPlatformAdapter("android");
    const os = await adapter.getOsInfo();
    const graphics = await adapter.getGraphicsCapabilities();

    expect(os.available).toBe(false);
    if (!os.available) expect(os.reason).toBe("not-collected");
    expect(graphics.available).toBe(false);
    if (!graphics.available) expect(graphics.reason).toBe("not-collected");
  });

  it("returns an empty runtime list to mean none detected", async () => {
    const adapter = new JsPlatformAdapter();
    expect(await adapter.listJavaRuntimes()).toEqual([]);
  });

  it("collects only uncollected device data", async () => {
    const adapter = new JsPlatformAdapter();
    const collector = adapter.getDeviceCollector();
    const profile = await collector.collect();

    expect(profile).toEqual(createEmptyDeviceProfile());
    expect(profile.collectedAt).toBeNull();
  });
});

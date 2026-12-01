import { DevicesModule } from "../../modules/devices/devices-module";
import { PerformanceModule } from "../../modules/performance/performance-module";
import { ProfilesModule } from "../../modules/profiles/profiles-module";
import { RuntimeModule } from "../../modules/runtime/runtime-module";
import { VersionsModule } from "../../modules/versions/versions-module";
import { available } from "../../shared/types";
import { JsPlatformAdapter } from "../../platform/js-adapter";
import { InMemoryKeyValueStore } from "../../storage/memory-store";
import { buildJvmArgs } from "../../modules/runtime/jvm-config";
import { buildLaunchPlan } from "../launch/launch-plan";
import { createLauncherCore } from "./launcher-core";

describe("core integration: real modules boot through the launcher core", () => {
  it("initializes the full module set, wires storage and shuts down cleanly", async () => {
    const storage = new InMemoryKeyValueStore();
    const core = createLauncherCore({ storage });

    const profiles = new ProfilesModule();
    const versions = new VersionsModule();
    const runtime = new RuntimeModule();
    const devices = new DevicesModule();
    const performance = new PerformanceModule();

    for (const module of [profiles, versions, runtime, devices, performance]) {
      expect(core.register(module).ok).toBe(true);
    }

    const boot = await core.initialize();
    expect(boot.ok).toBe(true);
    if (boot.ok) {
      expect(Object.values(boot.value.modules)).toEqual(["ready", "ready", "ready", "ready", "ready"]);
    }

    // Profile persistence flows through the shared injected store.
    const created = await profiles.getManager().create({
      id: "integration",
      displayName: "Integration",
      versionId: "child",
      memoryMb: 2048,
      performancePreset: "balanced",
    });
    expect(created.ok).toBe(true);
    expect(await storage.get("profiles:index")).toBeDefined();

    // Version registry validates and resolves inheritance.
    const base = versions.registerVersion({
      id: "base",
      type: "release",
      mainClass: "net.minecraft.client.main.Main",
      libraries: [],
    });
    expect(base.ok).toBe(true);
    const child = versions.registerVersion({
      id: "child",
      type: "custom",
      mainClass: "loader.Main",
      inheritsFrom: "base",
      libraries: [],
    });
    expect(child.ok).toBe(true);
    const chain = versions.resolveChain("child");
    expect(chain.ok).toBe(true);
    if (chain.ok) {
      expect(chain.value.map((v) => v.id)).toEqual(["base", "child"]);
    }

    // Runtime selection over detected runtimes.
    runtime.setDetectedRuntimes([
      { id: "jre-21", majorVersion: 21, vendor: "Temurin", architecture: "arm64", source: "bundled" },
    ]);
    const selected = runtime.selectFor({ minMajor: 17 });
    expect(selected.ok).toBe(true);

    // Device data stays unavailable until a native collector reports facts.
    expect(devices.getProfile().cpuCores.available).toBe(false);
    devices.recordCollection({ cpuCores: available(8), collectedAt: "2026-12-01T00:00:00.000Z" });
    expect(devices.getProfile().cpuCores).toEqual({ available: true, value: 8 });

    // Performance analysis is offline-only and honest.
    expect(performance.frameStats([60, 58, 30]).ok).toBe(true);
    expect(performance.recommend({ totalMemoryMb: available(2048), cpuCores: available(8) }).preset).toBe(
      "performance",
    );

    // Launch planning composes a plan from the collected pieces — no execution.
    if (created.ok && selected.ok && chain.ok) {
      const plan = buildLaunchPlan(
        { buildJvmArgs },
        { profile: created.value, versionChain: chain.value, runtime: selected.value },
      );
      expect(plan.ok).toBe(true);
      if (plan.ok) {
        expect(plan.value.stages[0]).toBe("validate-profile");
        expect(plan.value.jvmArgs).toEqual(["-Xms256M", "-Xmx2048M"]);
      }
    }

    // The platform adapter stays honest about missing native facts.
    const adapter = new JsPlatformAdapter("android");
    expect((await adapter.getOsInfo()).available).toBe(false);
    expect(await adapter.listJavaRuntimes()).toEqual([]);

    const stopped = await core.shutdown();
    expect(stopped.ok).toBe(true);
    expect(core.getState()).toBe("stopped");
    expect(() => profiles.getManager()).toThrow("ProfilesModule is not initialized");
  });
});

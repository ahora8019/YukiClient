import type { Profile } from "../../contracts/profiles";
import type { JavaRuntimeInfo } from "../../contracts/runtime";
import type { VersionMeta } from "../../contracts/versions";
import { makeValidationError } from "../errors/launcher-error";
import { buildLaunchPlan, DEFAULT_JVM_MIN_MEMORY_MB, LAUNCH_STAGES } from "./launch-plan";

const profile: Profile = {
  id: "survival",
  displayName: "Survival",
  versionId: "1.21.4",
  memoryMb: 2048,
  performancePreset: "balanced",
};

const version: VersionMeta = {
  id: "1.21.4",
  type: "release",
  mainClass: "net.minecraft.client.main.Main",
  libraries: [],
};

const runtime: JavaRuntimeInfo = {
  id: "jre-21",
  majorVersion: 21,
  vendor: "Temurin",
  architecture: "arm64",
  source: "bundled",
};

describe("buildLaunchPlan", () => {
  it("composes an ordered, non-executable plan with jvm args from the injected builder", () => {
    const receivedConfigs: Array<{ maxMemoryMb: number; minMemoryMb: number }> = [];
    const result = buildLaunchPlan(
      {
        buildJvmArgs: (config) => {
          receivedConfigs.push({ maxMemoryMb: config.maxMemoryMb, minMemoryMb: config.minMemoryMb });
          return ["-Xms256M", "-Xmx2048M"];
        },
      },
      { profile, versionChain: [version], runtime },
    );

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.stages).toEqual([...LAUNCH_STAGES]);
      expect(result.value.jvmArgs).toEqual(["-Xms256M", "-Xmx2048M"]);
      expect(result.value.profileId).toBe("survival");
      expect(result.value.versionId).toBe("1.21.4");
      expect(result.value.runtimeId).toBe("jre-21");
    }
    expect(receivedConfigs).toEqual([
      { maxMemoryMb: 2048, minMemoryMb: Math.min(DEFAULT_JVM_MIN_MEMORY_MB, 2048) },
    ]);
  });

  it("caps the initial heap at the profile max for tiny memory profiles", () => {
    let minSeen = -1;
    const tiny: Profile = { ...profile, memoryMb: 128 };
    const result = buildLaunchPlan(
      {
        buildJvmArgs: (config) => {
          minSeen = config.minMemoryMb;
          return [];
        },
      },
      { profile: tiny, versionChain: [version], runtime },
    );
    expect(result.ok).toBe(true);
    expect(minSeen).toBe(128);
  });

  it("rejects an empty version chain", () => {
    const result = buildLaunchPlan(
      { buildJvmArgs: () => [] },
      { profile, versionChain: [], runtime },
    );
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error[0]?.field).toBe("versionChain");
    }
  });

  it("rejects a chain that does not end at the profile version", () => {
    const other: VersionMeta = { ...version, id: "1.20.1" };
    const result = buildLaunchPlan(
      { buildJvmArgs: () => [] },
      { profile, versionChain: [other], runtime },
    );
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toEqual([
        makeValidationError("versionChain", 'chain must end at profile version "1.21.4"'),
      ]);
    }
  });

  it("rejects input that does not satisfy the builder", () => {
    const result = buildLaunchPlan(
      {
        buildJvmArgs: () => {
          throw new Error("bad jvm config");
        },
      },
      { profile, versionChain: [version], runtime },
    );
    expect(result.ok).toBe(false);
  });
});

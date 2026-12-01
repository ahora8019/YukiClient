import { makeValidationError } from "../../core/errors/launcher-error";
import { validateProfile } from "./profile-validation";

describe("validateProfile", () => {
  it("accepts a valid profile and trims the display name", () => {
    const result = validateProfile({
      id: "survival-main",
      displayName: "  Survival Main  ",
      versionId: "1.21.4",
      memoryMb: 2048,
      performancePreset: "balanced",
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.displayName).toBe("Survival Main");
      expect(result.value.modLoader).toBeUndefined();
    }
  });

  it("accepts the full optional surface (runtime, mod loader, game settings)", () => {
    const result = validateProfile({
      id: "pvp",
      displayName: "PvP",
      versionId: "1.8.9",
      runtimeId: "jre-8",
      memoryMb: 512,
      performancePreset: "performance",
      modLoader: { type: "fabric", version: "0.16.0" },
      gameSettings: { fov: 90, renderClouds: false, difficulty: "hard" },
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.modLoader).toEqual({ type: "fabric", version: "0.16.0" });
      expect(result.value.gameSettings).toEqual({ fov: 90, renderClouds: false, difficulty: "hard" });
    }
  });

  it("rejects non-object input", () => {
    for (const input of [null, undefined, 42, "profile", []]) {
      const result = validateProfile(input);
      expect(result.ok).toBe(false);
    }
  });

  it("reports every invalid field at once", () => {
    const result = validateProfile({
      id: "Bad Id!",
      displayName: "",
      versionId: "",
      memoryMb: 12.5,
      performancePreset: "ultra",
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toEqual([
        makeValidationError("id", "must be a slug of lowercase letters, digits and hyphens"),
        makeValidationError("displayName", "must be 1-48 characters after trimming"),
        makeValidationError("versionId", "must be a valid version id"),
        makeValidationError("memoryMb", "must be an integer between 256 and 8192"),
        makeValidationError("performancePreset", 'must be "performance", "balanced" or "quality"'),
      ]);
    }
  });

  it("enforces id and display-name limits", () => {
    const tooLongName = validateProfile({
      id: "ok-id",
      displayName: "x".repeat(49),
      versionId: "1.0",
      memoryMb: 1024,
      performancePreset: "quality",
    });
    expect(tooLongName.ok).toBe(false);

    const badId = validateProfile({
      id: "9starts-wrong?",
      displayName: "ok",
      versionId: "1.0",
      memoryMb: 1024,
      performancePreset: "quality",
    });
    expect(badId.ok).toBe(false);
  });

  it("enforces memory bounds (256 and 8192 are valid edges)", () => {
    const base = {
      id: "edge",
      displayName: "Edge",
      versionId: "1.0",
      performancePreset: "balanced",
    };
    expect(validateProfile({ ...base, memoryMb: 256 }).ok).toBe(true);
    expect(validateProfile({ ...base, memoryMb: 8192 }).ok).toBe(true);
    expect(validateProfile({ ...base, memoryMb: 255 }).ok).toBe(false);
    expect(validateProfile({ ...base, memoryMb: 8193 }).ok).toBe(false);
  });

  it("rejects malformed optional sections", () => {
    const base = {
      id: "opts",
      displayName: "Opts",
      versionId: "1.0",
      memoryMb: 1024,
      performancePreset: "balanced",
    };
    expect(validateProfile({ ...base, modLoader: { type: "rift" } }).ok).toBe(false);
    expect(validateProfile({ ...base, modLoader: { type: "fabric", version: "" } }).ok).toBe(false);
    expect(validateProfile({ ...base, runtimeId: "  " }).ok).toBe(false);
    expect(validateProfile({ ...base, gameSettings: { x: { nested: true } } }).ok).toBe(false);
    expect(validateProfile({ ...base, gameSettings: { x: undefined } }).ok).toBe(false);
  });

  it("ignores unknown extra fields for forward compatibility", () => {
    const result = validateProfile({
      id: "future",
      displayName: "Future",
      versionId: "1.0",
      memoryMb: 1024,
      performancePreset: "balanced",
      experimentalFlag: true,
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect("experimentalFlag" in result.value).toBe(false);
    }
  });
});

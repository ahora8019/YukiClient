import type { GameSettingValue, ModLoaderType, PerformancePreset, Profile } from "../../contracts/profiles";
import { err, ok, type Result } from "../../shared/types";
import { makeValidationError, type ValidationError } from "../../core/errors/launcher-error";

/** Profile ids are storage keys: lowercase slug, safe for file paths later. */
export const PROFILE_ID_PATTERN = /^[a-z0-9][a-z0-9-]{0,62}$/;
export const PROFILE_DISPLAY_NAME_MAX_LENGTH = 48;
export const PROFILE_MEMORY_MIN_MB = 256;
export const PROFILE_MEMORY_MAX_MB = 8192;

const PERFORMANCE_PRESETS: readonly PerformancePreset[] = ["performance", "balanced", "quality"];
const MOD_LOADER_TYPES: readonly ModLoaderType[] = ["fabric", "forge", "neoforge", "quilt"];

// Shared with the versions module contract (official-style ids).
const VERSION_ID_PATTERN = /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,63}$/;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isGameSettingValue(value: unknown): value is GameSettingValue {
  if (typeof value === "string" || typeof value === "boolean") return true;
  return typeof value === "number" && Number.isFinite(value);
}

/**
 * Validates raw profile data (e.g. from storage or a future import) into a
 * typed `Profile`. All field errors are reported together and unknown fields
 * are ignored for forward compatibility.
 */
export function validateProfile(input: unknown): Result<Profile, readonly ValidationError[]> {
  if (!isRecord(input)) {
    return err([makeValidationError("profile", "must be an object")]);
  }

  const errors: ValidationError[] = [];

  const id = input["id"];
  if (typeof id !== "string" || !PROFILE_ID_PATTERN.test(id)) {
    errors.push(makeValidationError("id", "must be a slug of lowercase letters, digits and hyphens"));
  }

  const rawName = input["displayName"];
  const displayName = typeof rawName === "string" ? rawName.trim() : "";
  if (displayName.length === 0 || displayName.length > PROFILE_DISPLAY_NAME_MAX_LENGTH) {
    errors.push(makeValidationError("displayName", "must be 1-48 characters after trimming"));
  }

  const versionId = input["versionId"];
  if (typeof versionId !== "string" || !VERSION_ID_PATTERN.test(versionId)) {
    errors.push(makeValidationError("versionId", "must be a valid version id"));
  }

  const memoryMb = input["memoryMb"];
  if (
    typeof memoryMb !== "number" ||
    !Number.isInteger(memoryMb) ||
    memoryMb < PROFILE_MEMORY_MIN_MB ||
    memoryMb > PROFILE_MEMORY_MAX_MB
  ) {
    errors.push(
      makeValidationError(
        "memoryMb",
        `must be an integer between ${PROFILE_MEMORY_MIN_MB} and ${PROFILE_MEMORY_MAX_MB}`,
      ),
    );
  }

  const preset = input["performancePreset"];
  if (typeof preset !== "string" || !PERFORMANCE_PRESETS.includes(preset as PerformancePreset)) {
    errors.push(
      makeValidationError("performancePreset", 'must be "performance", "balanced" or "quality"'),
    );
  }

  const runtimeId = input["runtimeId"];
  if (runtimeId !== undefined && (typeof runtimeId !== "string" || runtimeId.trim().length === 0)) {
    errors.push(makeValidationError("runtimeId", "must be a non-empty string when present"));
  }

  let modLoader: Profile["modLoader"];
  const rawLoader = input["modLoader"];
  if (rawLoader !== undefined) {
    if (!isRecord(rawLoader)) {
      errors.push(makeValidationError("modLoader", "must be an object when present"));
    } else {
      const type = rawLoader["type"];
      const loaderVersion = rawLoader["version"];
      if (typeof type !== "string" || !MOD_LOADER_TYPES.includes(type as ModLoaderType)) {
        errors.push(makeValidationError("modLoader.type", "must be a known mod loader"));
      } else if (
        loaderVersion !== undefined &&
        (typeof loaderVersion !== "string" || loaderVersion.trim().length === 0)
      ) {
        errors.push(makeValidationError("modLoader.version", "must not be empty when present"));
      } else {
        modLoader =
          loaderVersion === undefined
            ? { type: type as ModLoaderType }
            : { type: type as ModLoaderType, version: loaderVersion };
      }
    }
  }

  let gameSettings: Readonly<Record<string, GameSettingValue>> | undefined;
  const rawSettings = input["gameSettings"];
  if (rawSettings !== undefined) {
    if (!isRecord(rawSettings)) {
      errors.push(makeValidationError("gameSettings", "must be an object when present"));
    } else {
      const entries = Object.entries(rawSettings);
      const invalid = entries.find(([, value]) => !isGameSettingValue(value));
      if (invalid) {
        errors.push(
          makeValidationError(
            "gameSettings",
            "must only contain string, number or boolean values",
          ),
        );
      } else {
        gameSettings = Object.fromEntries(entries) as Record<string, GameSettingValue>;
      }
    }
  }

  if (errors.length > 0) {
    return err(errors);
  }

  const profile: Profile = {
    id: id as string,
    displayName,
    versionId: versionId as string,
    memoryMb: memoryMb as number,
    performancePreset: preset as PerformancePreset,
    ...(runtimeId !== undefined ? { runtimeId: runtimeId as string } : {}),
    ...(modLoader !== undefined ? { modLoader } : {}),
    ...(gameSettings !== undefined ? { gameSettings } : {}),
  };
  return ok(profile);
}

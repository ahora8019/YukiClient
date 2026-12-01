import type { VersionLibrary, VersionMeta, VersionType } from "../../contracts/versions";
import { err, ok, type Result } from "../../shared/types";
import { makeValidationError, type ValidationError } from "../../core/errors/launcher-error";

/** Official-style version ids: 1.21.4, 25w46a, custom-modpack-2 … */
export const VERSION_ID_PATTERN = /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,63}$/;
const SHA1_PATTERN = /^[0-9a-fA-F]{40}$/;

const VERSION_TYPES: readonly VersionType[] = [
  "release",
  "snapshot",
  "old_beta",
  "old_alpha",
  "custom",
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function validateVersionId(id: string): Result<string, ValidationError> {
  if (!VERSION_ID_PATTERN.test(id)) {
    return err(makeValidationError("versionId", "must be a valid version id"));
  }
  return ok(id);
}

/**
 * Validates version metadata against the official manifest shape (subset).
 * Field-level errors are collected in schema order for stable reporting.
 */
export function validateVersionMeta(input: unknown): Result<VersionMeta, readonly ValidationError[]> {
  if (!isRecord(input)) {
    return err([makeValidationError("version", "must be an object")]);
  }

  const errors: ValidationError[] = [];

  const id = input["id"];
  if (typeof id !== "string" || !VERSION_ID_PATTERN.test(id)) {
    errors.push(makeValidationError("id", "must be a valid version id"));
  }

  const type = input["type"];
  if (typeof type !== "string" || !VERSION_TYPES.includes(type as VersionType)) {
    errors.push(makeValidationError("type", "must be a known version type"));
  }

  const mainClass = input["mainClass"];
  if (typeof mainClass !== "string" || mainClass.trim().length === 0) {
    errors.push(makeValidationError("mainClass", "must not be empty"));
  }

  const inheritsFrom = input["inheritsFrom"];
  if (inheritsFrom !== undefined) {
    if (typeof inheritsFrom !== "string" || !VERSION_ID_PATTERN.test(inheritsFrom)) {
      errors.push(makeValidationError("inheritsFrom", "must be a valid version id"));
    } else if (inheritsFrom === id) {
      errors.push(makeValidationError("inheritsFrom", "must not inherit from itself"));
    }
  }

  let javaVersion: VersionMeta["javaVersion"];
  const rawJava = input["javaVersion"];
  if (rawJava !== undefined) {
    if (!isRecord(rawJava)) {
      errors.push(makeValidationError("javaVersion", "must be an object when present"));
    } else {
      const component = rawJava["component"];
      const majorVersion = rawJava["majorVersion"];
      if (typeof component !== "string" || component.trim().length === 0) {
        errors.push(makeValidationError("javaVersion.component", "must not be empty"));
      }
      if (typeof majorVersion !== "number" || !Number.isInteger(majorVersion) || majorVersion < 1) {
        errors.push(makeValidationError("javaVersion.majorVersion", "must be a positive integer"));
      }
      if (
        typeof component === "string" &&
        component.trim().length > 0 &&
        typeof majorVersion === "number" &&
        Number.isInteger(majorVersion) &&
        majorVersion >= 1
      ) {
        javaVersion = { component, majorVersion };
      }
    }
  }

  let assetIndex: VersionMeta["assetIndex"];
  const rawAssets = input["assetIndex"];
  if (rawAssets !== undefined) {
    if (!isRecord(rawAssets)) {
      errors.push(makeValidationError("assetIndex", "must be an object when present"));
    } else {
      const assetId = rawAssets["id"];
      const sha1 = rawAssets["sha1"];
      const size = rawAssets["size"];
      const totalSize = rawAssets["totalSize"];
      if (typeof assetId !== "string" || assetId.trim().length === 0) {
        errors.push(makeValidationError("assetIndex.id", "must not be empty"));
      }
      if (typeof sha1 !== "string" || !SHA1_PATTERN.test(sha1)) {
        errors.push(makeValidationError("assetIndex.sha1", "must be a 40-character hex digest"));
      }
      if (typeof size !== "number" || !Number.isInteger(size) || size < 0) {
        errors.push(makeValidationError("assetIndex.size", "must be a non-negative integer"));
      }
      if (typeof totalSize !== "number" || !Number.isInteger(totalSize) || totalSize < 0) {
        errors.push(makeValidationError("assetIndex.totalSize", "must be a non-negative integer"));
      }
      if (
        typeof assetId === "string" &&
        assetId.trim().length > 0 &&
        typeof sha1 === "string" &&
        SHA1_PATTERN.test(sha1) &&
        typeof size === "number" &&
        Number.isInteger(size) &&
        size >= 0 &&
        typeof totalSize === "number" &&
        Number.isInteger(totalSize) &&
        totalSize >= 0
      ) {
        assetIndex = { id: assetId, sha1, size, totalSize };
      }
    }
  }

  const rawLibraries = input["libraries"];
  const libraries: VersionLibrary[] = [];
  if (!Array.isArray(rawLibraries)) {
    errors.push(makeValidationError("libraries", "must be an array"));
  } else {
    rawLibraries.forEach((entry, position) => {
      const field = `libraries[${position}]`;
      if (!isRecord(entry)) {
        errors.push(makeValidationError(field, "must be an object"));
        return;
      }
      const name = entry["name"];
      if (typeof name !== "string" || name.trim().length === 0) {
        errors.push(makeValidationError(`${field}.name`, "must not be empty"));
        return;
      }
      const natives = entry["natives"];
      if (natives !== undefined) {
        const validNatives =
          isRecord(natives) && Object.values(natives).every((v) => typeof v === "string");
        if (!validNatives) {
          errors.push(
            makeValidationError(`${field}.natives`, "must be a record of OS keys to classifiers"),
          );
          return;
        }
      }
      const artifact = entry["artifact"];
      if (artifact !== undefined && !isRecord(artifact)) {
        errors.push(makeValidationError(`${field}.artifact`, "must be an object when present"));
        return;
      }
      libraries.push({
        name,
        ...(artifact !== undefined ? { artifact } : {}),
        ...(natives !== undefined
          ? { natives: natives as Record<string, string> }
          : {}),
      });
    });
  }

  if (errors.length > 0) {
    return err(errors);
  }

  return ok({
    id: id as string,
    type: type as VersionType,
    mainClass: mainClass as string,
    ...(inheritsFrom !== undefined ? { inheritsFrom: inheritsFrom as string } : {}),
    ...(javaVersion !== undefined ? { javaVersion } : {}),
    ...(assetIndex !== undefined ? { assetIndex } : {}),
    libraries,
  });
}

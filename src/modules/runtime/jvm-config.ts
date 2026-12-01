import type { JvmConfig } from "../../contracts/runtime";
import { err, ok, type Result } from "../../shared/types";
import { LauncherError, makeValidationError, type ValidationError } from "../../core/errors/launcher-error";

/** Heap bounds chosen for the target device range (2–8 GB RAM phones). */
export const MIN_JVM_MEMORY_MB = 64;
export const MAX_JVM_MEMORY_MB = 8192;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function validateJvmConfig(input: unknown): Result<JvmConfig, readonly ValidationError[]> {
  if (!isRecord(input)) {
    return err([makeValidationError("jvmConfig", "must be an object")]);
  }

  const errors: ValidationError[] = [];
  const min = input["minMemoryMb"];
  const max = input["maxMemoryMb"];
  const extra = input["extraArgs"];

  for (const [field, value] of [
    ["minMemoryMb", min],
    ["maxMemoryMb", max],
  ] as const) {
    if (
      typeof value !== "number" ||
      !Number.isInteger(value) ||
      value < MIN_JVM_MEMORY_MB ||
      value > MAX_JVM_MEMORY_MB
    ) {
      errors.push(
        makeValidationError(
          field,
          `must be an integer between ${MIN_JVM_MEMORY_MB} and ${MAX_JVM_MEMORY_MB}`,
        ),
      );
    }
  }

  if (
    typeof min === "number" &&
    typeof max === "number" &&
    Number.isInteger(min) &&
    Number.isInteger(max) &&
    min > max
  ) {
    errors.push(makeValidationError("minMemoryMb", "must not exceed maxMemoryMb"));
  }

  if (
    !Array.isArray(extra) ||
    !extra.every((arg) => typeof arg === "string" && arg.trim().length > 0)
  ) {
    errors.push(makeValidationError("extraArgs", "must be an array of non-empty strings"));
  }

  if (errors.length > 0) {
    return err(errors);
  }

  return ok({
    minMemoryMb: min as number,
    maxMemoryMb: max as number,
    extraArgs: [...(extra as string[])],
  });
}

/**
 * Formats JVM heap arguments. Throws `LauncherError` on invalid input —
 * callers that prefer explicit error handling use `validateJvmConfig` first
 * (the launch planner wraps builder failures into plan errors).
 */
export function buildJvmArgs(config: JvmConfig): readonly string[] {
  const validated = validateJvmConfig(config);
  if (!validated.ok) {
    throw new LauncherError("JVM_CONFIG_INVALID", "JVM configuration is invalid", {
      details: { errors: validated.error },
    });
  }
  return [`-Xms${validated.value.minMemoryMb}M`, `-Xmx${validated.value.maxMemoryMb}M`, ...validated.value.extraArgs];
}

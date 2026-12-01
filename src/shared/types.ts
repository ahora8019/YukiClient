/**
 * Shared primitive types for the Sakura Client core layer.
 *
 * `Result` makes error handling explicit instead of relying on thrown
 * exceptions across module boundaries. `Available<T>` distinguishes data that
 * was collected and equals zero from data that is not available at all — a
 * hard requirement for honest device and performance reporting.
 */

export type Result<T, E> =
  | { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly error: E };

export function ok<T>(value: T): Result<T, never> {
  return { ok: true, value };
}

export function err<E>(error: E): Result<never, E> {
  return { ok: false, error };
}

export function unwrapOr<T, E>(result: Result<T, E>, fallback: T): T {
  return result.ok ? result.value : fallback;
}

export type UnavailableReason =
  | "not-collected"
  | "unsupported"
  | "permission-denied"
  | "error";

export type Available<T> =
  | { readonly available: true; readonly value: T }
  | { readonly available: false; readonly reason: UnavailableReason };

export function available<T>(value: T): Available<T> {
  return { available: true, value };
}

export function unavailable<T>(reason: UnavailableReason): Available<T> {
  return { available: false, reason };
}

export function isAvailable<T>(
  value: Available<T>,
): value is Extract<Available<T>, { available: true }> {
  return value.available;
}

export function unwrapOrAvailable<T>(value: Available<T>, fallback: T): T {
  return value.available ? value.value : fallback;
}

export type JsonPrimitive = string | number | boolean | null;
export type JsonValue = JsonPrimitive | readonly JsonValue[] | { readonly [key: string]: JsonValue };

/**
 * Structural check for values JSON can represent. Rejects NaN/Infinity,
 * functions, class instances and undefined members.
 */
export function isJsonValue(value: unknown): value is JsonValue {
  if (value === null) return true;
  const type = typeof value;
  if (type === "string" || type === "boolean") return true;
  if (type === "number") return Number.isFinite(value as number);
  if (Array.isArray(value)) return value.every((item) => isJsonValue(item));
  if (type === "object") {
    if (Object.getPrototypeOf(value) !== Object.prototype && Object.getPrototypeOf(value) !== null) {
      return false;
    }
    return Object.values(value as Record<string, unknown>).every((item) => isJsonValue(item));
  }
  return false;
}

/** Structural deep copy for JSON values (no shared references). */
export function cloneJson(value: JsonValue): JsonValue {
  if (Array.isArray(value)) return value.map(cloneJson);
  if (value !== null && typeof value === "object") {
    const copy: Record<string, JsonValue> = {};
    for (const [key, item] of Object.entries(value)) {
      copy[key] = cloneJson(item);
    }
    return copy;
  }
  return value;
}

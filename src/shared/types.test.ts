import {
  available,
  err,
  isAvailable,
  isJsonValue,
  ok,
  unavailable,
  unwrapOr,
  unwrapOrAvailable,
  type Available,
  type JsonValue,
  type Result,
} from "./types";

describe("Result", () => {
  it("wraps success values", () => {
    const result: Result<number, string> = ok(42);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value).toBe(42);
    } else {
      throw new Error("expected ok result");
    }
  });

  it("wraps error values without leaking a value", () => {
    const result: Result<number, string> = err("boom");
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toBe("boom");
      expect("value" in result).toBe(false);
    } else {
      throw new Error("expected err result");
    }
  });

  it("unwraps with a fallback on error", () => {
    expect(unwrapOr(ok(7), 0)).toBe(7);
    expect(unwrapOr(err<string>("nope"), 0)).toBe(0);
  });
});

describe("Available", () => {
  it("distinguishes an actual zero value from unavailable data", () => {
    const zero: Available<number> = available(0);
    const missing: Available<number> = unavailable("not-collected");
    expect(isAvailable(zero)).toBe(true);
    expect(isAvailable(missing)).toBe(false);
    expect(unwrapOrAvailable(zero, -1)).toBe(0);
    expect(unwrapOrAvailable(missing, -1)).toBe(-1);
  });

  it("preserves the unavailability reason", () => {
    const value: Available<string> = unavailable("permission-denied");
    if (!value.available) {
      expect(value.reason).toBe("permission-denied");
    } else {
      throw new Error("expected unavailable value");
    }
  });
});

describe("isJsonValue", () => {
  it("accepts valid JSON values", () => {
    expect(isJsonValue(null)).toBe(true);
    expect(isJsonValue(true)).toBe(true);
    expect(isJsonValue(3)).toBe(true);
    expect(isJsonValue("x")).toBe(true);
    expect(isJsonValue([1, "a", false, null])).toBe(true);
    expect(isJsonValue({ a: { b: [null] } })).toBe(true);
  });

  it("rejects values JSON cannot represent", () => {
    expect(isJsonValue(undefined)).toBe(false);
    expect(isJsonValue(Number.NaN)).toBe(false);
    expect(isJsonValue(Number.POSITIVE_INFINITY)).toBe(false);
    expect(isJsonValue(() => 1)).toBe(false);
    expect(isJsonValue(new Date())).toBe(false);
    expect(isJsonValue({ a: undefined })).toBe(false);
    expect(isJsonValue([0, Number.NaN])).toBe(false);
  });
});

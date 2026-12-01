import {
  isLauncherError,
  LauncherError,
  makeValidationError,
  type ValidationError,
} from "./launcher-error";

describe("LauncherError", () => {
  it("carries code, module and structured details", () => {
    const cause = new Error("root cause");
    const error = new LauncherError("CORE_MODULE_INIT_FAILED", "init failed", {
      moduleId: "profiles",
      details: { attempt: 2 },
      cause,
    });

    expect(error).toBeInstanceOf(Error);
    expect(error.name).toBe("LauncherError");
    expect(error.code).toBe("CORE_MODULE_INIT_FAILED");
    expect(error.moduleId).toBe("profiles");
    expect(error.details).toEqual({ attempt: 2 });
    expect(error.cause).toBe(cause);
    expect(error.message).toBe("init failed");
  });

  it("omits optional fields when not provided", () => {
    const error = new LauncherError("CORE_INVALID_STATE", "bad state");
    expect(error.moduleId).toBeUndefined();
    expect(error.details).toBeUndefined();
    expect(error.cause).toBeUndefined();
  });

  it("is guarded by isLauncherError", () => {
    expect(isLauncherError(new LauncherError("STORAGE_ERROR", "x"))).toBe(true);
    expect(isLauncherError(new Error("plain"))).toBe(false);
    expect(isLauncherError({ code: "STORAGE_ERROR" })).toBe(false);
    expect(isLauncherError(null)).toBe(false);
  });
});

describe("makeValidationError", () => {
  it("builds field-level validation errors", () => {
    const error: ValidationError = makeValidationError("displayName", "must not be empty");
    expect(error.field).toBe("displayName");
    expect(error.message).toBe("must not be empty");
  });
});

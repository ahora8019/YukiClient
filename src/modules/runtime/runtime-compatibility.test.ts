import type { JavaRuntimeInfo, RuntimeRequirement } from "../../contracts/runtime";
import { isRuntimeCompatible, selectRuntime } from "./runtime-compatibility";

function runtime(id: string, majorVersion: number, source: JavaRuntimeInfo["source"] = "system"): JavaRuntimeInfo {
  return { id, majorVersion, vendor: "Test", architecture: "arm64", source };
}

describe("isRuntimeCompatible", () => {
  it("accepts majors at or above the minimum", () => {
    const req: RuntimeRequirement = { minMajor: 17 };
    expect(isRuntimeCompatible(runtime("a", 17), req)).toBe(true);
    expect(isRuntimeCompatible(runtime("b", 21), req)).toBe(true);
    expect(isRuntimeCompatible(runtime("c", 16), req)).toBe(false);
  });

  it("enforces the optional maximum", () => {
    const req: RuntimeRequirement = { minMajor: 8, maxMajor: 8 };
    expect(isRuntimeCompatible(runtime("a", 8), req)).toBe(true);
    expect(isRuntimeCompatible(runtime("b", 11), req)).toBe(false);
  });
});

describe("selectRuntime", () => {
  const req: RuntimeRequirement = { minMajor: 17, preferredMajor: 21 };

  it("fails when no compatible runtime exists", () => {
    const result = selectRuntime([runtime("old-8", 8), runtime("old-11", 11)], req);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe("RUNTIME_NONE_AVAILABLE");
    }
  });

  it("fails on an empty runtime list", () => {
    const result = selectRuntime([], req);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe("RUNTIME_NONE_AVAILABLE");
    }
  });

  it("prefers the exact preferred major over others", () => {
    const result = selectRuntime(
      [runtime("j17", 17, "bundled"), runtime("j21", 21, "system"), runtime("j25", 25, "bundled")],
      req,
    );
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.id).toBe("j21");
    }
  });

  it("prefers bundled sources when no preferred major matches", () => {
    const result = selectRuntime(
      [runtime("sys-25", 25, "system"), runtime("bundled-17", 17, "bundled")],
      { minMajor: 17 },
    );
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.id).toBe("bundled-17");
    }
  });

  it("prefers the lowest sufficient major and breaks ties deterministically", () => {
    const result = selectRuntime(
      [runtime("z-25", 25, "system"), runtime("a-25", 25, "system"), runtime("m-17", 17, "system")],
      { minMajor: 17 },
    );
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.id).toBe("m-17");
    }

    const tie = selectRuntime([runtime("z-25", 25, "system"), runtime("a-25", 25, "system")], {
      minMajor: 17,
    });
    if (tie.ok) {
      expect(tie.value.id).toBe("a-25");
    } else {
      throw new Error("expected a deterministic selection");
    }
  });
});

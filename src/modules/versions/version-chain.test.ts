import type { VersionMeta } from "../../contracts/versions";
import { resolveVersionChain } from "./version-chain";

function version(id: string, inheritsFrom?: string): VersionMeta {
  return { id, type: "custom", mainClass: "main.Class", libraries: [], ...(inheritsFrom ? { inheritsFrom } : {}) };
}

describe("resolveVersionChain", () => {
  it("returns a single-entry chain for a plain version", () => {
    const result = resolveVersionChain({ "1.21.4": version("1.21.4") }, "1.21.4");
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.map((v) => v.id)).toEqual(["1.21.4"]);
    }
  });

  it("returns ancestors first for inherited versions", () => {
    const result = resolveVersionChain(
      {
        base: version("base"),
        mid: version("mid", "base"),
        leaf: version("leaf", "mid"),
      },
      "leaf",
    );
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.map((v) => v.id)).toEqual(["base", "mid", "leaf"]);
    }
  });

  it("reports an unknown leaf version", () => {
    const result = resolveVersionChain({}, "ghost");
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe("VERSION_NOT_FOUND");
    }
  });

  it("reports a missing parent", () => {
    const result = resolveVersionChain({ leaf: version("leaf", "missing-parent") }, "leaf");
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe("VERSION_PARENT_MISSING");
      expect(result.error.details).toMatchObject({ missing: "missing-parent" });
    }
  });

  it("detects direct and transitive inheritance cycles", () => {
    const direct = resolveVersionChain({ a: version("a", "a") }, "a");
    // Self-inheritance is also rejected by validation; the resolver must not loop.
    expect(direct.ok).toBe(false);

    const transitive = resolveVersionChain(
      { a: version("a", "b"), b: version("b", "c"), c: version("c", "a") },
      "a",
    );
    expect(transitive.ok).toBe(false);
    if (!transitive.ok) {
      expect(transitive.error.code).toBe("VERSION_INHERITANCE_CYCLE");
      expect(transitive.error.details).toMatchObject({ modules: ["a", "b", "c"] });
    }
  });
});

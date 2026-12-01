import { makeValidationError } from "../../core/errors/launcher-error";
import { validateVersionId, validateVersionMeta } from "./version-validation";

describe("validateVersionId", () => {
  it("accepts official-style ids", () => {
    for (const id of ["1.21.4", "25w46a", "1.8.9", "custom-modpack-2", "a_b.c"]) {
      expect(validateVersionId(id).ok).toBe(true);
    }
  });

  it("rejects empty, oversized and malformed ids", () => {
    expect(validateVersionId("").ok).toBe(false);
    expect(validateVersionId(" leading").ok).toBe(false);
    expect(validateVersionId("-leading-dash").ok).toBe(false);
    expect(validateVersionId("x".repeat(65)).ok).toBe(false);
    expect(validateVersionId("bad id").ok).toBe(false);
    expect(validateVersionId("../traversal").ok).toBe(false);
  });
});

describe("validateVersionMeta", () => {
  const minimal = {
    id: "1.21.4",
    type: "release",
    mainClass: "net.minecraft.client.main.Main",
    libraries: [],
  };

  it("accepts a minimal official-style entry", () => {
    const result = validateVersionMeta(minimal);
    expect(result.ok).toBe(true);
  });

  it("accepts the full metadata surface (inheritance, java, assets, natives)", () => {
    const result = validateVersionMeta({
      ...minimal,
      id: "fabric-loader-0.16.0-1.21.4",
      type: "custom",
      inheritsFrom: "1.21.4",
      javaVersion: { component: "java-runtime-delta", majorVersion: 21 },
      assetIndex: { id: "21", sha1: "a".repeat(40), size: 100, totalSize: 500 },
      libraries: [
        { name: "com.example:lib:1.0", artifact: { path: "com/example/lib/1.0/lib-1.0.jar", sha1: "b".repeat(40), size: 10, url: "https://example.invalid/lib.jar" } },
        { name: "org.lwjgl:lwjgl:3.3.3", natives: { linux: "natives-linux" } },
      ],
    });

    expect(result.ok).toBe(true);
  });

  it("reports every invalid field at once", () => {
    const result = validateVersionMeta({
      id: "",
      type: "release-x",
      mainClass: "",
      inheritsFrom: "1.21.4",
      javaVersion: { component: "", majorVersion: 0 },
      assetIndex: { id: "21", sha1: "short", size: -1, totalSize: 0 },
      libraries: [{ name: "" }],
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toEqual([
        makeValidationError("id", "must be a valid version id"),
        makeValidationError("type", "must be a known version type"),
        makeValidationError("mainClass", "must not be empty"),
        makeValidationError("javaVersion.component", "must not be empty"),
        makeValidationError("javaVersion.majorVersion", "must be a positive integer"),
        makeValidationError("assetIndex.sha1", "must be a 40-character hex digest"),
        makeValidationError("assetIndex.size", "must be a non-negative integer"),
        makeValidationError("libraries[0].name", "must not be empty"),
      ]);
    }
  });

  it("rejects self-inheritance", () => {
    const result = validateVersionMeta({ ...minimal, inheritsFrom: minimal.id });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toEqual([
        makeValidationError("inheritsFrom", "must not inherit from itself"),
      ]);
    }
  });

  it("rejects non-object and malformed library shapes", () => {
    expect(validateVersionMeta("string").ok).toBe(false);
    expect(validateVersionMeta({ ...minimal, libraries: "not-an-array" }).ok).toBe(false);
    expect(validateVersionMeta({ ...minimal, libraries: [{ name: "x", natives: "linux" }] }).ok).toBe(false);
    expect(validateVersionMeta({ ...minimal, type: 5 }).ok).toBe(false);
  });
});

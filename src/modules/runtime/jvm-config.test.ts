import { buildJvmArgs, validateJvmConfig } from "./jvm-config";

describe("validateJvmConfig", () => {
  it("accepts a valid configuration", () => {
    const result = validateJvmConfig({ minMemoryMb: 256, maxMemoryMb: 2048, extraArgs: ["-XX:+UseG1GC"] });
    expect(result.ok).toBe(true);
  });

  it("rejects min above max, non-integers and out-of-bounds memory", () => {
    expect(validateJvmConfig({ minMemoryMb: 4096, maxMemoryMb: 1024, extraArgs: [] }).ok).toBe(false);
    expect(validateJvmConfig({ minMemoryMb: 12.5, maxMemoryMb: 1024, extraArgs: [] }).ok).toBe(false);
    expect(validateJvmConfig({ minMemoryMb: 32, maxMemoryMb: 1024, extraArgs: [] }).ok).toBe(false);
    expect(validateJvmConfig({ minMemoryMb: 256, maxMemoryMb: 99999, extraArgs: [] }).ok).toBe(false);
    expect(validateJvmConfig({ minMemoryMb: 256, maxMemoryMb: 1024, extraArgs: [""] }).ok).toBe(false);
    expect(validateJvmConfig(null).ok).toBe(false);
  });
});

describe("buildJvmArgs", () => {
  it("formats heap flags and appends extra args", () => {
    expect(buildJvmArgs({ minMemoryMb: 256, maxMemoryMb: 2048, extraArgs: ["-XX:+UseG1GC"] })).toEqual([
      "-Xms256M",
      "-Xmx2048M",
      "-XX:+UseG1GC",
    ]);
  });

  it("throws a typed error for invalid configurations", () => {
    expect(() => buildJvmArgs({ minMemoryMb: 4096, maxMemoryMb: 1024, extraArgs: [] })).toThrow(
      "JVM configuration is invalid",
    );
  });
});

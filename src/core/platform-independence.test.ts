import { readdirSync, readFileSync, statSync } from "fs";
import { join } from "path";

/**
 * Architecture rule: the shared core (contracts, core, modules, shared,
 * storage) must stay platform-independent — no react-native or expo imports.
 * Platform bindings live in src/platform and the UI shell only.
 */
const SHARED_ROOTS = ["contracts", "core", "modules", "shared", "storage"];
const FORBIDDEN = /from\s+["'](react-native|expo|expo-[a-z-]+)["']/;

function collectSources(dir: string, out: string[] = []): string[] {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      collectSources(full, out);
    } else if (entry.endsWith(".ts") && !entry.endsWith(".test.ts")) {
      out.push(full);
    }
  }
  return out;
}

describe("cross-platform foundation: shared core independence", () => {
  it("no shared-core module imports a platform or Expo implementation", () => {
    const offenders: string[] = [];
    for (const root of SHARED_ROOTS) {
      const dir = join(__dirname, "..", root);
      for (const file of collectSources(dir)) {
        const source = readFileSync(file, "utf8");
        if (FORBIDDEN.test(source)) {
          offenders.push(file);
        }
      }
    }
    expect(offenders).toEqual([]);
  });

  it("platform bindings are confined to src/platform and never leak into modules", () => {
    const moduleSources = collectSources(join(__dirname, "..", "modules"));
    for (const file of moduleSources) {
      expect(readFileSync(file, "utf8")).not.toContain("../platform/");
      expect(readFileSync(file, "utf8")).not.toContain("../../platform/");
    }
  });
});

import { readFileSync } from "fs";
import { join } from "path";
import { APP_VERSION } from "./app-version";

function readJson(path: string): Record<string, unknown> {
  return JSON.parse(readFileSync(join(__dirname, "..", "..", path), "utf8")) as Record<
    string,
    unknown
  >;
}

describe("product version consistency", () => {
  it("APP_VERSION matches package.json", () => {
    const pkg = readJson("package.json");
    expect(APP_VERSION).toBe(pkg["version"]);
  });

  it("app.json expo version matches APP_VERSION (release metadata untouched)", () => {
    const app = readJson("app.json");
    const expo = app["expo"] as Record<string, unknown>;
    expect(expo["version"]).toBe(APP_VERSION);

    // Guarded metadata: renaming/renumbering these requires explicit
    // Product Owner approval, so the consistency fix must not touch them.
    const android = expo["android"] as Record<string, unknown>;
    expect(android["package"]).toBe("com.ahora8019.sakuracraft");
    expect(android["versionCode"]).toBe(2);
  });
});

/**
 * Jest configuration for SakuraCraft core unit tests.
 *
 * Core logic is plain TypeScript and runs in the node test environment for
 * fast, dependency-free tests. React Native UI code is intentionally outside
 * the test roots of this milestone.
 */
module.exports = {
  testEnvironment: "node",
  roots: ["<rootDir>/src"],
  testMatch: ["**/*.test.ts"],
  moduleFileExtensions: ["ts", "js", "json"],
  transform: {
    "^.+\\.ts$": ["ts-jest", { tsconfig: "tsconfig.test.json" }],
  },
};

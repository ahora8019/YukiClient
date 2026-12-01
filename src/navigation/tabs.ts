/**
 * Launcher shell tab definitions.
 * UI-only module: no runtime, engine, or platform dependencies.
 */

export type Tab = "Home" | "Versions" | "Library" | "Device" | "Settings";

export interface TabDef {
  readonly key: Tab;
  readonly icon: string;
}

export const tabs: readonly TabDef[] = [
  { key: "Home", icon: "⌂" },
  { key: "Versions", icon: "▣" },
  { key: "Library", icon: "◇" },
  { key: "Device", icon: "▤" },
  { key: "Settings", icon: "⚙" },
];

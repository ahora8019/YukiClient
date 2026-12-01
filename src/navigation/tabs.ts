import type { IconName } from "../components/ui/AppIcon";

/**
 * Launcher shell navigation model.
 * UI-only module: no runtime, engine, or platform dependencies.
 */

export type Tab = "Home" | "Versions" | "Profiles" | "Settings";

/** Full-screen sections reachable from Home shortcuts (overlay with back). */
export type SubScreen = "Library" | "Device" | "Compatibility";

export interface TabDef {
  readonly key: Tab;
  readonly label: string;
  readonly icon: IconName;
  readonly iconActive: IconName;
}

export const tabs: readonly TabDef[] = [
  { key: "Home", label: "Home", icon: "home-outline", iconActive: "home" },
  { key: "Versions", label: "Versions", icon: "layers-outline", iconActive: "layers" },
  { key: "Profiles", label: "Profiles", icon: "people-outline", iconActive: "people" },
  { key: "Settings", label: "Settings", icon: "settings-outline", iconActive: "settings" },
];

export interface ScreenNavigation {
  readonly activeTab: Tab;
  readonly subScreen: SubScreen | null;
  openTab: (tab: Tab) => void;
  openSubScreen: (screen: SubScreen) => void;
  closeSubScreen: () => void;
}

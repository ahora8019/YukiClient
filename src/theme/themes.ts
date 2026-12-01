import { neutral, status } from "./tokens";

/**
 * Accent themes. Dark-first identity: deep navy neutrals + one sakura-derived
 * accent family per theme. Users can switch accents live in Settings.
 */
export type AccentId = "sakura" | "fuji" | "mizu";

export interface AccentTheme {
  readonly id: AccentId;
  readonly label: string;
  readonly accent: string;
  readonly accentSoft: string;
  readonly accentDeep: string;
  readonly accentMuted: string;
  readonly accentBorder: string;
  readonly onAccent: string;
}

export const accentThemes: Record<AccentId, AccentTheme> = {
  sakura: {
    id: "sakura",
    label: "Sakura",
    accent: "#F4A5C6",
    accentSoft: "#F8C9DE",
    accentDeep: "#D67BA6",
    accentMuted: "#2A1726",
    accentBorder: "#5E3854",
    onAccent: "#2A1220",
  },
  fuji: {
    id: "fuji",
    label: "Fuji",
    accent: "#B7A6EC",
    accentSoft: "#D4C9F5",
    accentDeep: "#8E76D1",
    accentMuted: "#1E1A33",
    accentBorder: "#4A3F73",
    onAccent: "#171233",
  },
  mizu: {
    id: "mizu",
    label: "Mizu",
    accent: "#8FC7F0",
    accentSoft: "#BBDDF7",
    accentDeep: "#5F9DD4",
    accentMuted: "#12222F",
    accentBorder: "#33556F",
    onAccent: "#0E2231",
  },
};

export type Palette = typeof neutral & typeof status & AccentTheme;

export function paletteFor(accentId: AccentId): Palette {
  return { ...neutral, ...status, ...accentThemes[accentId] };
}

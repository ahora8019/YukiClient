import type { TextStyle } from "react-native";

/**
 * Sakura Client design tokens — static foundation.
 * Accent colors live in `themes.ts` and are resolved per user theme choice.
 * Keep native/runtime concerns out of the design system.
 */

export const neutral = {
  bg: "#090C13",
  bgChrome: "#0B0F17",
  surface: "#121724",
  surfaceRaised: "#182031",
  surfaceSunken: "#0D121C",
  border: "#222B3D",
  borderStrong: "#2F3B52",
  divider: "#1A2130",
  textPrimary: "#F2F0F5",
  textSecondary: "#A4ADC0",
  textTertiary: "#6C7689",
  textDisabled: "#4A5265",
  overlay: "rgba(9, 12, 19, 0.86)",
} as const;

export const status = {
  success: "#84D2A9",
  successBg: "#122820",
  successBorder: "#28493A",
  warning: "#E5B771",
  warningBg: "#2B2214",
  warningBorder: "#544124",
  danger: "#EA8C8C",
  dangerBg: "#2C181A",
  dangerBorder: "#572A2D",
  info: "#8FBCEC",
  infoBg: "#14202F",
  infoBorder: "#2A425E",
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const radii = {
  sm: 10,
  md: 14,
  lg: 18,
  xl: 24,
  pill: 999,
} as const;

type TypographyScale = Record<
  "display" | "title" | "subtitle" | "section" | "body" | "bodySmall" | "caption" | "micro",
  TextStyle
>;

export const typography: TypographyScale = {
  display: { fontSize: 32, lineHeight: 36, fontWeight: "800", letterSpacing: -0.6 },
  title: { fontSize: 22, lineHeight: 28, fontWeight: "800", letterSpacing: -0.2 },
  subtitle: { fontSize: 16, lineHeight: 22, fontWeight: "700" },
  section: { fontSize: 11, lineHeight: 14, fontWeight: "800", letterSpacing: 1.8 },
  body: { fontSize: 14, lineHeight: 21, fontWeight: "500" },
  bodySmall: { fontSize: 12, lineHeight: 18, fontWeight: "500" },
  caption: { fontSize: 11, lineHeight: 15, fontWeight: "600" },
  micro: { fontSize: 10, lineHeight: 13, fontWeight: "700", letterSpacing: 1 },
};

export const motion = {
  duration: {
    quick: 140,
    base: 220,
    slow: 340,
  },
  spring: {
    snappy: { damping: 18, stiffness: 260, mass: 0.6 },
    soft: { damping: 22, stiffness: 170, mass: 0.8 },
  },
} as const;

/** Very subtle depth only — heavy shadows/blur are avoided for low-end devices. */
export const depth = {
  soft: {
    shadowColor: "#000000",
    shadowOpacity: 0.22,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
} as const;

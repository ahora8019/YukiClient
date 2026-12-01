/** Shared UI tokens. Keep native/runtime concerns outside the design system. */
export const colors = {
  background: "#0A0D14",
  surface: "#121722",
  surfaceRaised: "#171724",
  surfaceMuted: "#0F141E",
  border: "#252D3B",
  text: "#F5F2F7",
  textSecondary: "#A9B0BE",
  textMuted: "#858D9D",
  accent: "#F3A6C8",
  accentMuted: "#241824",
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
} as const;

export const radii = {
  sm: 8,
  md: 15,
  lg: 18,
  xl: 24,
} as const;

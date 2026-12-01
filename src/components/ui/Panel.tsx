import React from "react";
import { StyleSheet, Text, View, type ViewStyle } from "react-native";
import { neutral, radii, spacing } from "../../theme/tokens";

type PanelProps = {
  children: React.ReactNode;
  style?: ViewStyle | ViewStyle[];
  elevated?: boolean;
};

/**
 * Layered surface used across the launcher. Depth comes from borders and
 * surface layering — no expensive blur or heavy shadows on low-end devices.
 */
export function Panel({ children, style, elevated = false }: PanelProps) {
  return <View style={[styles.panel, elevated && styles.elevated, style]}>{children}</View>;
}

type OverlineProps = {
  children: React.ReactNode;
  color?: string;
};

/** Small tracked-caps label used inside panels and section headers. */
export function Overline({ children, color }: OverlineProps) {
  return <Text style={[styles.overline, color ? { color } : undefined]}>{children}</Text>;
}

const styles = StyleSheet.create({
  panel: {
    borderRadius: radii.lg,
    backgroundColor: neutral.surface,
    borderWidth: 1,
    borderColor: neutral.border,
    padding: spacing.lg,
  },
  elevated: {
    backgroundColor: neutral.surfaceRaised,
    borderColor: neutral.borderStrong,
  },
  overline: {
    color: neutral.textTertiary,
    fontSize: 10,
    lineHeight: 13,
    fontWeight: "700",
    letterSpacing: 1.2,
  },
});

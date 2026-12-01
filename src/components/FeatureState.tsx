import React from "react";
import { StyleSheet, Text, View } from "react-native";
import type { Capability } from "../services/capabilities";
import { neutral, radii, spacing, typography } from "../theme/tokens";
import { usePalette } from "../state/AppProvider";
import { StatusBadge } from "./ui/StatusBadge";

type FeatureStateProps = {
  capability: Capability;
};

/**
 * A non-interactive, honest state for services that are not available yet.
 * Never renders mock data or implies functionality that does not exist.
 */
export function FeatureState({ capability }: FeatureStateProps) {
  const palette = usePalette();
  return (
    <View style={styles.container} accessible accessibilityRole="summary">
      <View style={[styles.iconRing, { borderColor: palette.accentBorder, backgroundColor: palette.accentMuted }]}>
        <View style={[styles.iconCore, { backgroundColor: palette.accent }]} />
      </View>
      <Text style={styles.title}>{capability.title}</Text>
      <Text style={styles.description}>{capability.description}</Text>
      <View style={styles.badgeRow}>
        <StatusBadge kind={capability.status === "planned" ? "planned" : "notConnected"} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    padding: spacing.xl,
    borderRadius: radii.lg,
    backgroundColor: neutral.surfaceSunken,
    borderWidth: 1,
    borderColor: neutral.border,
    alignItems: "center",
  },
  iconRing: {
    width: 44,
    height: 44,
    borderRadius: radii.pill,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.md,
  },
  iconCore: {
    width: 10,
    height: 10,
    borderRadius: 5,
    opacity: 0.85,
  },
  title: {
    ...typography.subtitle,
    color: neutral.textPrimary,
    textAlign: "center",
  },
  description: {
    ...typography.bodySmall,
    color: neutral.textSecondary,
    textAlign: "center",
    marginTop: spacing.sm,
  },
  badgeRow: {
    marginTop: spacing.lg,
  },
});

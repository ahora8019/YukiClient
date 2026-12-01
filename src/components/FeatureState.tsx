import React from "react";
import { StyleSheet, Text, View } from "react-native";
import type { Capability } from "../services/capabilities";
import { colors, radii, spacing } from "../theme/tokens";

type FeatureStateProps = {
  capability: Capability;
};

/** A non-interactive, honest state for services that are not available yet. */
export function FeatureState({ capability }: FeatureStateProps) {
  return (
    <View style={styles.container} accessible accessibilityRole="summary">
      <Text style={styles.title}>{capability.title}</Text>
      <Text style={styles.description}>{capability.description}</Text>
      <Text style={styles.status}>
        {capability.status === "planned" ? "PLANNED" : "NOT CONNECTED"}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    marginTop: 35,
    padding: spacing.xl,
    borderRadius: radii.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  title: { color: colors.text, fontSize: 14, fontWeight: "700" },
  description: { color: colors.textSecondary, fontSize: 12, lineHeight: 19, marginTop: spacing.sm },
  status: { color: colors.accent, fontSize: 10, letterSpacing: 1.1, marginTop: spacing.md, fontWeight: "800" },
});

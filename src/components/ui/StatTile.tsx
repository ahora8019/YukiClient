import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { neutral, radii, spacing, typography } from "../../theme/tokens";
import { usePalette } from "../../state/AppProvider";
import { AppIcon, type IconName } from "./AppIcon";

type StatTileProps = {
  icon: IconName;
  label: string;
  value: string;
  hint?: string;
};

/** Compact metric tile used on Home and Device summaries. */
export function StatTile({ icon, label, value, hint }: StatTileProps) {
  const palette = usePalette();
  return (
    <View style={styles.tile}>
      <View style={[styles.iconWrap, { backgroundColor: palette.accentMuted, borderColor: palette.accentBorder }]}>
        <AppIcon name={icon} size={15} color={palette.accent} />
      </View>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value} numberOfLines={1}>
        {value}
      </Text>
      {hint ? (
        <Text style={styles.hint} numberOfLines={2}>
          {hint}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    flexGrow: 1,
    flexBasis: "30%",
    minWidth: 96,
    borderRadius: radii.md,
    backgroundColor: neutral.surface,
    borderWidth: 1,
    borderColor: neutral.border,
    padding: spacing.md,
  },
  iconWrap: {
    width: 28,
    height: 28,
    borderRadius: radii.sm,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.sm,
  },
  label: {
    ...typography.micro,
    color: neutral.textTertiary,
  },
  value: {
    ...typography.subtitle,
    color: neutral.textPrimary,
    marginTop: spacing.xs,
  },
  hint: {
    ...typography.caption,
    color: neutral.textTertiary,
    marginTop: spacing.xs,
  },
});

import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { neutral, radii, spacing, typography } from "../theme/tokens";
import { usePalette } from "../state/AppProvider";
import { AppIcon, type IconName } from "./ui/AppIcon";

type QuickCardProps = {
  icon: IconName;
  title: string;
  detail: string;
  onPress: () => void;
};

/** Home-screen shortcut card that navigates to a launcher section. */
export function QuickCard({ icon, title, detail, onPress }: QuickCardProps) {
  const palette = usePalette();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Open ${title}`}
      accessibilityHint={detail}
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={[styles.iconWrap, { backgroundColor: palette.accentMuted, borderColor: palette.accentBorder }]}>
        <AppIcon name={icon} size={17} color={palette.accent} />
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.detail} numberOfLines={2}>
        {detail}
      </Text>
      <View style={styles.arrow}>
        <AppIcon name="arrow-forward" size={13} color={neutral.textTertiary} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: "48.5%",
    minHeight: 116,
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderRadius: radii.lg,
    backgroundColor: neutral.surface,
    borderWidth: 1,
    borderColor: neutral.border,
  },
  pressed: {
    backgroundColor: neutral.surfaceRaised,
    borderColor: neutral.borderStrong,
  },
  iconWrap: {
    width: 30,
    height: 30,
    borderRadius: radii.sm,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.md,
  },
  title: {
    ...typography.body,
    color: neutral.textPrimary,
    fontWeight: "800",
  },
  detail: {
    ...typography.caption,
    color: neutral.textTertiary,
    marginTop: spacing.xs,
  },
  arrow: {
    position: "absolute",
    right: spacing.lg,
    top: spacing.lg,
  },
});

import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { neutral, radii, spacing, typography } from "../../theme/tokens";
import { usePalette } from "../../state/AppProvider";
import { AppIcon, type IconName } from "./AppIcon";

type ListRowProps = {
  icon: IconName;
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
  onPress?: () => void;
  chevron?: boolean;
  disabled?: boolean;
};

/** Row used in lists (activity, settings links, shortcuts). */
export function ListRow({
  icon,
  title,
  subtitle,
  right,
  onPress,
  chevron = false,
  disabled = false,
}: ListRowProps) {
  const palette = usePalette();
  return (
    <Pressable
      onPress={disabled ? undefined : onPress}
      disabled={disabled || !onPress}
      accessibilityRole={onPress && !disabled ? "button" : undefined}
      accessibilityLabel={title}
      accessibilityState={{ disabled: disabled || !onPress }}
      style={({ pressed }) => [styles.row, pressed && !disabled && styles.pressed]}
    >
      <View style={[styles.iconWrap, { backgroundColor: palette.accentMuted }]}>
        <AppIcon name={icon} size={15} color={palette.accent} />
      </View>
      <View style={styles.body}>
        <Text style={[styles.title, disabled && styles.disabledText]} numberOfLines={1}>
          {title}
        </Text>
        {subtitle ? (
          <Text style={styles.subtitle} numberOfLines={2}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {right ? <View style={styles.right}>{right}</View> : null}
      {chevron ? (
        <AppIcon name="chevron-forward" size={16} color={neutral.textTertiary} />
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderRadius: radii.md,
    gap: spacing.md,
  },
  pressed: {
    backgroundColor: neutral.surfaceSunken,
  },
  iconWrap: {
    width: 32,
    height: 32,
    borderRadius: radii.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  body: { flex: 1 },
  title: {
    ...typography.body,
    color: neutral.textPrimary,
    fontWeight: "700",
  },
  disabledText: {
    color: neutral.textDisabled,
  },
  subtitle: {
    ...typography.caption,
    color: neutral.textTertiary,
    marginTop: 2,
  },
  right: {
    marginLeft: spacing.sm,
  },
});

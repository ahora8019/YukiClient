import React from "react";
import { StyleSheet, Switch, Text, View } from "react-native";
import { neutral, spacing, typography } from "../../theme/tokens";
import { usePalette } from "../../state/AppProvider";

type SwitchRowProps = {
  title: string;
  description?: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
  disabled?: boolean;
};

/** Native switch row — platform-native feel with themed tint colors. */
export function SwitchRow({
  title,
  description,
  value,
  onValueChange,
  disabled = false,
}: SwitchRowProps) {
  const palette = usePalette();
  return (
    <View style={styles.row}>
      <View style={styles.body}>
        <Text style={[styles.title, disabled && styles.disabled]}>{title}</Text>
        {description ? <Text style={styles.description}>{description}</Text> : null}
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        disabled={disabled}
        accessibilityLabel={title}
        trackColor={{ false: neutral.border, true: palette.accentDeep }}
        thumbColor={value ? palette.accentSoft : neutral.textTertiary}
        ios_backgroundColor={neutral.border}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: spacing.md,
    gap: spacing.md,
  },
  body: { flex: 1 },
  title: {
    ...typography.body,
    color: neutral.textPrimary,
    fontWeight: "600",
  },
  disabled: {
    color: neutral.textDisabled,
  },
  description: {
    ...typography.caption,
    color: neutral.textTertiary,
    marginTop: 2,
  },
});

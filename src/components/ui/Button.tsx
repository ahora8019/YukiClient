import React, { useCallback } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View, type ViewStyle } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { neutral, radii, spacing } from "../../theme/tokens";
import { usePalette } from "../../state/AppProvider";
import { usePressScale } from "../../motion/motion";
import { AppIcon, type IconName } from "./AppIcon";

export type ButtonVariant = "primary" | "secondary" | "ghost";
export type ButtonSize = "md" | "lg";

type ButtonProps = {
  label: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  loading?: boolean;
  icon?: IconName;
  fullWidth?: boolean;
  accessibilityHint?: string;
  style?: ViewStyle;
};

/**
 * Primary action button with press feedback on the UI thread.
 * - primary: subtle sakura gradient (accent theme aware)
 * - secondary: bordered surface
 * - ghost: text-only action
 */
export function Button({
  label,
  onPress,
  variant = "secondary",
  size = "md",
  disabled = false,
  loading = false,
  icon,
  fullWidth = false,
  accessibilityHint,
  style,
}: ButtonProps) {
  const palette = usePalette();
  const inert = disabled || loading;
  const { onPressIn, onPressOut, animatedStyle } = usePressScale(!inert);

  const handlePress = useCallback(() => {
    if (inert) return;
    onPress?.();
  }, [inert, onPress]);

  const height = size === "lg" ? 54 : 44;
  const textColor =
    variant === "primary" ? palette.onAccent : variant === "ghost" ? palette.accent : neutral.textPrimary;

  const content = (
    <View style={styles.row}>
      {loading ? (
        <ActivityIndicator size="small" color={textColor} />
      ) : icon ? (
        <AppIcon name={icon} size={size === "lg" ? 18 : 16} color={textColor} />
      ) : null}
      <Text
        style={[
          styles.label,
          { color: inert && variant !== "primary" ? neutral.textDisabled : textColor },
        ]}
        numberOfLines={1}
      >
        {label}
      </Text>
    </View>
  );

  return (
    <Pressable
      onPress={handlePress}
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      disabled={inert}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: inert, busy: loading }}
      style={[fullWidth && styles.fullWidth, style]}
    >
      <View style={[animatedStyle, { borderRadius: variant === "ghost" ? radii.md : radii.pill }]}>
        {variant === "primary" ? (
          <LinearGradient
            colors={
              inert
                ? [neutral.surfaceRaised, neutral.surfaceRaised]
                : [palette.accentSoft, palette.accent, palette.accentDeep]
            }
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[
              styles.base,
              styles.primary,
              { height, opacity: inert ? 0.75 : 1 },
            ]}
          >
            {content}
          </LinearGradient>
        ) : (
          <View
            style={[
              styles.base,
              {
                height,
                borderRadius: variant === "ghost" ? radii.md : radii.pill,
              },
              variant === "secondary" && [
                styles.secondary,
                { backgroundColor: neutral.surfaceRaised, borderColor: neutral.borderStrong },
              ],
              variant === "ghost" && styles.ghost,
            ]}
          >
            {content}
          </View>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fullWidth: { width: "100%" },
  base: {
    borderRadius: radii.pill,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.xl,
  },
  primary: { borderWidth: 0 },
  secondary: { borderWidth: 1 },
  ghost: { backgroundColor: "transparent" },
  row: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  label: {
    fontSize: 13,
    fontWeight: "800",
    letterSpacing: 1.1,
  },
});

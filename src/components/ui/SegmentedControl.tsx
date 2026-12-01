import React, { useCallback, useEffect, useState } from "react";
import { LayoutChangeEvent, Pressable, StyleSheet, Text, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { motion, neutral, radii, spacing } from "../../theme/tokens";
import { useApp, usePalette } from "../../state/AppProvider";

export interface SegmentOption<T extends string | number> {
  value: T;
  label: string;
}

type SegmentedControlProps<T extends string | number> = {
  options: readonly SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  accessibilityLabelPrefix?: string;
};

/**
 * Compact segmented control with a sliding selection pill.
 * The indicator animates on the UI thread and respects reduce motion.
 */
export function SegmentedControl<T extends string | number>({
  options,
  value,
  onChange,
  accessibilityLabelPrefix = "Option",
}: SegmentedControlProps<T>) {
  const palette = usePalette();
  const { reduceMotion } = useApp();
  const [containerWidth, setContainerWidth] = useState(0);

  const index = Math.max(
    0,
    options.findIndex((o) => o.value === value),
  );
  const itemWidth = containerWidth > 0 ? containerWidth / options.length : 0;
  const translateX = useSharedValue(0);

  useEffect(() => {
    translateX.value = reduceMotion
      ? index * itemWidth
      : withTiming(index * itemWidth, { duration: motion.duration.base });
  }, [index, itemWidth, reduceMotion, translateX]);

  const indicatorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  const onLayout = useCallback((e: LayoutChangeEvent) => {
    setContainerWidth(e.nativeEvent.layout.width);
  }, []);

  return (
    <View style={styles.track} onLayout={onLayout} accessibilityRole="tablist">
      {itemWidth > 0 ? (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.indicator,
            indicatorStyle,
            { width: itemWidth, backgroundColor: palette.accentMuted, borderColor: palette.accentBorder },
          ]}
        />
      ) : null}
      {options.map((option, i) => {
        const active = i === index;
        return (
          <Pressable
            key={String(option.value)}
            onPress={() => onChange(option.value)}
            style={styles.item}
            accessibilityRole="tab"
            accessibilityLabel={`${accessibilityLabelPrefix} ${option.label}`}
            accessibilityState={{ selected: active }}
          >
            <Text
              style={[
                styles.itemLabel,
                { color: active ? palette.accent : neutral.textTertiary },
              ]}
              numberOfLines={1}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: "row",
    borderRadius: radii.md,
    backgroundColor: neutral.surfaceSunken,
    borderWidth: 1,
    borderColor: neutral.border,
    padding: 3,
    position: "relative",
  },
  indicator: {
    position: "absolute",
    top: 3,
    bottom: 3,
    left: 3,
    borderRadius: radii.sm,
    borderWidth: 1,
  },
  item: {
    flex: 1,
    minHeight: 34,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.xs,
  },
  itemLabel: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.4,
  },
});

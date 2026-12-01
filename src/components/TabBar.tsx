import React, { useCallback, useEffect, useState } from "react";
import { LayoutChangeEvent, Pressable, StyleSheet, Text, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";
import { motion, neutral, radii, spacing } from "../theme/tokens";
import { useApp, usePalette } from "../state/AppProvider";
import type { Tab } from "../navigation/tabs";
import { tabs } from "../navigation/tabs";
import { AppIcon } from "./ui/AppIcon";

type TabBarProps = {
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
};

/**
 * Bottom navigation with an animated selection pill.
 * The indicator runs on the UI thread and stops entirely under reduce motion.
 */
export function TabBar({ activeTab, onTabChange }: TabBarProps) {
  const palette = usePalette();
  const { reduceMotion } = useApp();
  const [trackWidth, setTrackWidth] = useState(0);

  const index = Math.max(
    0,
    tabs.findIndex((t) => t.key === activeTab),
  );
  const itemWidth = trackWidth > 0 ? trackWidth / tabs.length : 0;
  const translateX = useSharedValue(0);

  useEffect(() => {
    translateX.value = reduceMotion
      ? index * itemWidth
      : withSpring(index * itemWidth, motion.spring.soft);
  }, [index, itemWidth, reduceMotion, translateX]);

  const pillStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  const onLayout = useCallback((e: LayoutChangeEvent) => {
    setTrackWidth(e.nativeEvent.layout.width);
  }, []);

  return (
    <View style={styles.wrap}>
      <View style={styles.tabBar} onLayout={onLayout} accessibilityRole="tablist" accessibilityLabel="Main navigation">
        {itemWidth > 0 ? (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.pill,
              pillStyle,
              {
                width: itemWidth,
                backgroundColor: palette.accentMuted,
                borderColor: palette.accentBorder,
              },
            ]}
          />
        ) : null}
        {tabs.map((tab) => {
          const active = tab.key === activeTab;
          return (
            <Pressable
              key={tab.key}
              onPress={() => onTabChange(tab.key)}
              style={styles.tabItem}
              accessibilityRole="tab"
              accessibilityLabel={tab.label}
              accessibilityState={{ selected: active }}
            >
              <AppIcon
                name={active ? tab.iconActive : tab.icon}
                size={21}
                color={active ? palette.accent : neutral.textTertiary}
              />
              <Text
                style={[
                  styles.tabLabel,
                  { color: active ? palette.accent : neutral.textTertiary },
                  active && styles.tabLabelActive,
                ]}
              >
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: neutral.bgChrome,
    borderTopWidth: 1,
    borderTopColor: neutral.divider,
  },
  tabBar: {
    flexDirection: "row",
    paddingHorizontal: spacing.sm,
    paddingTop: spacing.sm,
    position: "relative",
  },
  pill: {
    position: "absolute",
    top: spacing.sm,
    bottom: spacing.sm,
    left: spacing.sm,
    borderRadius: radii.md,
    borderWidth: 1,
  },
  tabItem: {
    flex: 1,
    minHeight: 52,
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 0.3,
  },
  tabLabelActive: {
    fontWeight: "800",
    letterSpacing: 0.6,
  },
});

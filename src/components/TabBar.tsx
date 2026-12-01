import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import type { Tab } from "../navigation/tabs";
import { tabs } from "../navigation/tabs";
import { colors } from "../theme/tokens";

type TabBarProps = {
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
};

/** Bottom navigation for the launcher shell. */
export function TabBar({ activeTab, onTabChange }: TabBarProps) {
  return (
    <View style={styles.tabBar} accessibilityRole="tablist" accessibilityLabel="Main navigation">
      {tabs.map((tab) => {
        const active = activeTab === tab.key;
        return (
          <TouchableOpacity
            key={tab.key}
            accessibilityRole="tab"
            accessibilityLabel={tab.key}
            accessibilityState={{ selected: active }}
            onPress={() => onTabChange(tab.key)}
            style={styles.tabItem}
          >
            <Text style={[styles.tabIcon, active && styles.tabIconActive]}>{tab.icon}</Text>
            <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>{tab.key}</Text>
            {active ? <View style={styles.activeDot} /> : null}
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    minHeight: 70, paddingBottom: 7, paddingTop: 8, paddingHorizontal: 8,
    flexDirection: "row", backgroundColor: colors.surfaceMuted,
    borderTopWidth: 1, borderTopColor: "#242B38",
  },
  tabItem: { flex: 1, minHeight: 48, alignItems: "center", justifyContent: "center" },
  tabIcon: { color: "#697283", fontSize: 19, minHeight: 24 },
  tabIconActive: { color: "#F3A6C8" },
  tabLabel: { color: "#697283", fontSize: 11, marginTop: 2 },
  tabLabelActive: { color: "#F3A6C8", fontWeight: "800" },
  activeDot: { width: 3, height: 3, borderRadius: 2, backgroundColor: "#F3A6C8", marginTop: 3 },
});

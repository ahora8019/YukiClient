import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { FeatureState } from "../components/FeatureState";
import type { Tab } from "../navigation/tabs";
import { capabilities } from "../services/capabilities";

type PlaceholderScreenProps = {
  tab: Exclude<Tab, "Home">;
};

/**
 * Honest placeholder for launcher sections whose services are not connected.
 * It reports capability state instead of pretending data is available.
 */
export function PlaceholderScreen({ tab }: PlaceholderScreenProps) {
  const content = {
    Versions: {
      icon: "▣",
      title: "Game versions",
      subtitle: "Your game profiles will live here.",
      capability: capabilities.versions,
    },
    Library: {
      icon: "◇",
      title: "Your library",
      subtitle: "Keep your mods and resource packs organized.",
      capability: capabilities.library,
    },
    Device: {
      icon: "▤",
      title: "Device overview",
      subtitle: "A quick look at the hardware running SakuraCraft.",
      capability: capabilities.device,
    },
    Settings: {
      icon: "⚙",
      title: "Settings",
      subtitle: "Shape the launcher around the way you play.",
      capability: capabilities.settings,
    },
  }[tab];

  return (
    <View style={styles.emptyWrap}>
      <View style={styles.emptyIconWrap}>
        <Text style={styles.emptyIcon}>{content.icon}</Text>
      </View>
      <Text style={styles.emptyEyebrow}>SAKURACRAFT / {tab.toUpperCase()}</Text>
      <Text style={styles.emptyTitle}>{content.title}</Text>
      <Text style={styles.emptySubtitle}>{content.subtitle}</Text>
      <FeatureState capability={content.capability} />
    </View>
  );
}

const styles = StyleSheet.create({
  emptyWrap: { flex: 1, alignItems: "center", paddingTop: 70, minHeight: 470 },
  emptyIconWrap: {
    width: 76, height: 76, borderRadius: 25, backgroundColor: "#241A28",
    borderWidth: 1, borderColor: "#57384E", alignItems: "center", justifyContent: "center",
  },
  emptyIcon: { color: "#F3A6C8", fontSize: 31 },
  emptyEyebrow: { color: "#F3A6C8", fontSize: 11, fontWeight: "800", letterSpacing: 1.8, marginTop: 25 },
  emptyTitle: { color: "#F7F2F7", fontSize: 25, fontWeight: "800", marginTop: 10 },
  emptySubtitle: { color: "#9299A8", fontSize: 12, textAlign: "center", marginTop: 8, lineHeight: 19, maxWidth: 260 },
});

import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { QuickCard } from "../components/QuickCard";
import type { Tab } from "../navigation/tabs";
import { capabilities } from "../services/capabilities";
import { colors } from "../theme/tokens";

type HomeScreenProps = {
  onNavigate: (tab: Tab) => void;
};

function Label({ children }: { children: React.ReactNode }) {
  return <Text style={styles.label}>{children}</Text>;
}

/** Launcher home: hero with the (disabled) Play action and quick navigation. */
export function HomeScreen({ onNavigate }: HomeScreenProps) {
  return (
    <>
      <View style={styles.hero}>
        <View style={styles.heroGlow} />
        <Text style={styles.eyebrow}>MOBILE JAVA EDITION LAUNCHER</Text>
        <Text style={styles.heroTitle}>Your world.{"\n"}Your way.</Text>
        <Text style={styles.heroCopy}>
          A new home for your Minecraft adventures.
        </Text>
        <View style={styles.versionPill}>
          <View style={styles.pulse} />
          <Text style={styles.versionText}>LAUNCHER PREVIEW · V0.1</Text>
        </View>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Play is not available yet"
          accessibilityHint={capabilities.runtime.description}
          accessibilityState={{ disabled: true }}
          disabled
          style={[styles.playButton, styles.playButtonDisabled]}
        >
          <Text style={styles.playIcon}>▶</Text>
          <Text style={styles.playText}>PLAY</Text>
          <Text style={styles.soonText}>COMING SOON</Text>
        </TouchableOpacity>
        <Text style={styles.playHint}>{capabilities.runtime.title}</Text>
      </View>

      <View style={styles.sectionHeading}>
        <Label>YOUR WORKSPACE</Label>
        <Text style={styles.sectionNote}>QUICK ACCESS</Text>
      </View>
      <View style={styles.grid}>
        <QuickCard icon="▣" title="Versions" detail="Manage game profiles" onPress={() => onNavigate("Versions")} />
        <QuickCard icon="◇" title="Library" detail="Mods & resource packs" onPress={() => onNavigate("Library")} />
        <QuickCard icon="▤" title="Device" detail="Hardware overview" onPress={() => onNavigate("Device")} />
        <QuickCard icon="⚙" title="Settings" detail="Make it yours" onPress={() => onNavigate("Settings")} />
      </View>
      <View style={styles.notice}>
        <Text style={styles.noticeIcon}>✦</Text>
        <View style={styles.noticeBody}>
          <Text style={styles.noticeTitle}>The foundation is taking shape</Text>
          <Text style={styles.noticeCopy}>
            This preview is the launcher interface. Minecraft installation and gameplay will arrive in later development phases.
          </Text>
        </View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  hero: {
    backgroundColor: colors.surfaceRaised, borderRadius: 24, padding: 22, overflow: "hidden",
    borderWidth: 1, borderColor: "#30283A", minHeight: 340,
  },
  heroGlow: {
    position: "absolute", width: 210, height: 210, borderRadius: 110,
    backgroundColor: "#63334F", opacity: 0.22, right: -80, top: -75,
  },
  eyebrow: { color: "#F3A6C8", fontSize: 11, fontWeight: "800", letterSpacing: 1.7 },
  heroTitle: { color: "#FFF9FC", fontSize: 39, lineHeight: 43, fontWeight: "800", marginTop: 19, letterSpacing: -1.1 },
  heroCopy: { color: "#B5B1C0", fontSize: 13, lineHeight: 20, marginTop: 11, maxWidth: 240 },
  versionPill: {
    flexDirection: "row", alignItems: "center", alignSelf: "flex-start",
    backgroundColor: "#252333", paddingHorizontal: 10, paddingVertical: 7,
    borderRadius: 20, marginTop: 19,
  },
  pulse: { width: 6, height: 6, borderRadius: 3, backgroundColor: "#F3A6C8", marginRight: 7 },
  versionText: { color: "#D8C8D2", fontSize: 10, letterSpacing: 1, fontWeight: "700" },
  playButton: {
    height: 54, borderRadius: 15, marginTop: 23, flexDirection: "row",
    alignItems: "center", justifyContent: "center", backgroundColor: "#F3A6C8",
  },
  playButtonDisabled: { opacity: 0.82 },
  playIcon: { color: "#21131D", fontSize: 14, marginRight: 10 },
  playText: { color: "#21131D", fontSize: 13, fontWeight: "900", letterSpacing: 2 },
  soonText: { color: "#5E3B50", fontSize: 10, fontWeight: "900", letterSpacing: 1, marginLeft: 10 },
  playHint: { color: "#81798B", fontSize: 10, textAlign: "center", marginTop: 9 },
  sectionHeading: { flexDirection: "row", alignItems: "center", marginTop: 28, marginBottom: 13 },
  label: { color: "#F2EDF2", fontSize: 10, fontWeight: "800", letterSpacing: 1.5 },
  sectionNote: { color: "#747B8B", fontSize: 10, letterSpacing: 1.2, marginLeft: "auto" },
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" },
  notice: {
    flexDirection: "row", padding: 15, borderRadius: 17, marginTop: 8,
    backgroundColor: "#171522", borderWidth: 1, borderColor: "#34283A",
  },
  noticeIcon: { color: "#F3A6C8", fontSize: 19, marginRight: 12 },
  noticeBody: { flex: 1 },
  noticeTitle: { color: "#EDE5EC", fontSize: 11, fontWeight: "800" },
  noticeCopy: { color: "#9993A1", fontSize: 10, lineHeight: 16, marginTop: 5 },
});

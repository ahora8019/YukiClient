import React, { useState } from "react";
import {
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

type Tab = "Home" | "Versions" | "Library" | "Device" | "Settings";

const tabs: { key: Tab; icon: string }[] = [
  { key: "Home", icon: "⌂" },
  { key: "Versions", icon: "▣" },
  { key: "Library", icon: "◇" },
  { key: "Device", icon: "▤" },
  { key: "Settings", icon: "⚙" },
];

function Label({ children }: { children: React.ReactNode }) {
  return <Text style={styles.label}>{children}</Text>;
}

function HomeScreen({ onNavigate }: { onNavigate: (tab: Tab) => void }) {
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
          disabled
          style={[styles.playButton, styles.playButtonDisabled]}
        >
          <Text style={styles.playIcon}>▶</Text>
          <Text style={styles.playText}>PLAY</Text>
          <Text style={styles.soonText}>COMING SOON</Text>
        </TouchableOpacity>
        <Text style={styles.playHint}>Game runtime is not connected yet</Text>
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

function QuickCard({
  icon,
  title,
  detail,
  onPress,
}: {
  icon: string;
  title: string;
  detail: string;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity accessibilityRole="button" style={styles.quickCard} onPress={onPress}>
      <Text style={styles.quickIcon}>{icon}</Text>
      <Text style={styles.quickTitle}>{title}</Text>
      <Text style={styles.quickDetail}>{detail}</Text>
      <Text style={styles.cardArrow}>↗</Text>
    </TouchableOpacity>
  );
}

function PlaceholderScreen({ tab }: { tab: Exclude<Tab, "Home"> }) {
  const content = {
    Versions: {
      icon: "▣",
      title: "Game versions",
      subtitle: "Your game profiles will live here.",
      detail: "No versions installed",
      action: "VERSION MANAGER · COMING SOON",
    },
    Library: {
      icon: "◇",
      title: "Your library",
      subtitle: "Keep your mods and resource packs organized.",
      detail: "Your library is empty",
      action: "LIBRARY MANAGEMENT · COMING SOON",
    },
    Device: {
      icon: "▤",
      title: "Device overview",
      subtitle: "A quick look at the hardware running SakuraCraft.",
      detail: "Device profiling is not connected yet",
      action: "HARDWARE DETECTION · COMING SOON",
    },
    Settings: {
      icon: "⚙",
      title: "Settings",
      subtitle: "Shape the launcher around the way you play.",
      detail: "No preferences to configure yet",
      action: "LAUNCHER PREFERENCES · COMING SOON",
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
      <View style={styles.emptyCard}>
        <Text style={styles.emptyCardTitle}>{content.detail}</Text>
        <Text style={styles.emptyCardHint}>{content.action}</Text>
      </View>
    </View>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>("Home");

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#0A0D14" />
      <View style={styles.app}>
        <View style={styles.topbar}>
          <View style={styles.brandMark}><Text style={styles.brandMarkText}>桜</Text></View>
          <View style={styles.brandTextWrap}>
            <Text style={styles.brandName}>SAKURA<Text style={styles.brandAccent}>CRAFT</Text></Text>
            <Text style={styles.brandCaption}>A BETTER WAY TO PLAY</Text>
          </View>
          <View style={styles.previewBadge}><Text style={styles.previewBadgeText}>PREVIEW</Text></View>
        </View>

        <ScrollView
          style={styles.content}
          contentContainerStyle={styles.contentInner}
          showsVerticalScrollIndicator={false}
        >
          {activeTab === "Home" ? (
            <HomeScreen onNavigate={setActiveTab} />
          ) : (
            <PlaceholderScreen tab={activeTab} />
          )}
          <Text style={styles.footer}>SAKURACRAFT · BUILT FOR YOUR NEXT WORLD</Text>
        </ScrollView>

        <View style={styles.tabBar}>
          {tabs.map((tab) => {
            const active = activeTab === tab.key;
            return (
              <TouchableOpacity
                key={tab.key}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                onPress={() => setActiveTab(tab.key)}
                style={styles.tabItem}
              >
                <Text style={[styles.tabIcon, active && styles.tabIconActive]}>{tab.icon}</Text>
                <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>{tab.key}</Text>
                {active ? <View style={styles.activeDot} /> : null}
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#0A0D14" },
  app: { flex: 1, backgroundColor: "#0A0D14" },
  topbar: {
    height: 72, paddingHorizontal: 20, flexDirection: "row",
    alignItems: "center", borderBottomWidth: 1, borderBottomColor: "#1C2230",
  },
  brandMark: {
    width: 39, height: 39, borderRadius: 13, backgroundColor: "#F3A6C8",
    alignItems: "center", justifyContent: "center",
  },
  brandMarkText: { color: "#17111A", fontSize: 23, fontWeight: "800" },
  brandTextWrap: { marginLeft: 11 },
  brandName: { color: "#F5F2F7", fontSize: 15, letterSpacing: 2.1, fontWeight: "800" },
  brandAccent: { color: "#F3A6C8" },
  brandCaption: { color: "#7D8495", fontSize: 8, letterSpacing: 1.65, marginTop: 3 },
  previewBadge: {
    marginLeft: "auto", borderWidth: 1, borderColor: "#604257",
    backgroundColor: "#241824", borderRadius: 20, paddingHorizontal: 10, paddingVertical: 6,
  },
  previewBadgeText: { color: "#F3A6C8", fontSize: 9, fontWeight: "800", letterSpacing: 1 },
  content: { flex: 1 },
  contentInner: { paddingHorizontal: 20, paddingTop: 22, paddingBottom: 24 },
  hero: {
    backgroundColor: "#171724", borderRadius: 24, padding: 22, overflow: "hidden",
    borderWidth: 1, borderColor: "#30283A", minHeight: 340,
  },
  heroGlow: {
    position: "absolute", width: 210, height: 210, borderRadius: 110,
    backgroundColor: "#63334F", opacity: 0.22, right: -80, top: -75,
  },
  eyebrow: { color: "#F3A6C8", fontSize: 9, fontWeight: "800", letterSpacing: 1.7 },
  heroTitle: { color: "#FFF9FC", fontSize: 39, lineHeight: 43, fontWeight: "800", marginTop: 19, letterSpacing: -1.1 },
  heroCopy: { color: "#B5B1C0", fontSize: 13, lineHeight: 20, marginTop: 11, maxWidth: 240 },
  versionPill: {
    flexDirection: "row", alignItems: "center", alignSelf: "flex-start",
    backgroundColor: "#252333", paddingHorizontal: 10, paddingVertical: 7,
    borderRadius: 20, marginTop: 19,
  },
  pulse: { width: 6, height: 6, borderRadius: 3, backgroundColor: "#F3A6C8", marginRight: 7 },
  versionText: { color: "#D8C8D2", fontSize: 8, letterSpacing: 1, fontWeight: "700" },
  playButton: {
    height: 54, borderRadius: 15, marginTop: 23, flexDirection: "row",
    alignItems: "center", justifyContent: "center", backgroundColor: "#F3A6C8",
  },
  playButtonDisabled: { opacity: 0.82 },
  playIcon: { color: "#21131D", fontSize: 14, marginRight: 10 },
  playText: { color: "#21131D", fontSize: 13, fontWeight: "900", letterSpacing: 2 },
  soonText: { color: "#5E3B50", fontSize: 8, fontWeight: "900", letterSpacing: 1, marginLeft: 10 },
  playHint: { color: "#81798B", fontSize: 10, textAlign: "center", marginTop: 9 },
  sectionHeading: { flexDirection: "row", alignItems: "center", marginTop: 28, marginBottom: 13 },
  label: { color: "#F2EDF2", fontSize: 10, fontWeight: "800", letterSpacing: 1.5 },
  sectionNote: { color: "#747B8B", fontSize: 8, letterSpacing: 1.2, marginLeft: "auto" },
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" },
  quickCard: {
    width: "48.2%", minHeight: 132, padding: 15, marginBottom: 11,
    borderRadius: 17, backgroundColor: "#121722", borderWidth: 1, borderColor: "#242C3A",
  },
  quickIcon: { color: "#F3A6C8", fontSize: 20, marginBottom: 12 },
  quickTitle: { color: "#F5F2F7", fontSize: 13, fontWeight: "800" },
  quickDetail: { color: "#858D9D", fontSize: 10, marginTop: 5 },
  cardArrow: { color: "#777F90", position: "absolute", right: 14, top: 13, fontSize: 14 },
  notice: {
    flexDirection: "row", padding: 15, borderRadius: 17, marginTop: 8,
    backgroundColor: "#171522", borderWidth: 1, borderColor: "#34283A",
  },
  noticeIcon: { color: "#F3A6C8", fontSize: 19, marginRight: 12 },
  noticeBody: { flex: 1 },
  noticeTitle: { color: "#EDE5EC", fontSize: 11, fontWeight: "800" },
  noticeCopy: { color: "#9993A1", fontSize: 10, lineHeight: 16, marginTop: 5 },
  emptyWrap: { flex: 1, alignItems: "center", paddingTop: 70, minHeight: 470 },
  emptyIconWrap: {
    width: 76, height: 76, borderRadius: 25, backgroundColor: "#241A28",
    borderWidth: 1, borderColor: "#57384E", alignItems: "center", justifyContent: "center",
  },
  emptyIcon: { color: "#F3A6C8", fontSize: 31 },
  emptyEyebrow: { color: "#F3A6C8", fontSize: 9, fontWeight: "800", letterSpacing: 1.8, marginTop: 25 },
  emptyTitle: { color: "#F7F2F7", fontSize: 25, fontWeight: "800", marginTop: 10 },
  emptySubtitle: { color: "#9299A8", fontSize: 12, textAlign: "center", marginTop: 8, lineHeight: 19, maxWidth: 260 },
  emptyCard: {
    width: "100%", marginTop: 35, padding: 20, borderRadius: 18,
    backgroundColor: "#121722", borderWidth: 1, borderColor: "#252D3B",
  },
  emptyCardTitle: { color: "#EDE9EF", fontSize: 13, fontWeight: "700" },
  emptyCardHint: { color: "#F3A6C8", fontSize: 8, letterSpacing: 1.1, marginTop: 11, fontWeight: "800" },
  footer: { color: "#555D6B", fontSize: 8, textAlign: "center", letterSpacing: 1.1, marginTop: 24, marginBottom: 6 },
  tabBar: {
    height: 70, paddingBottom: 7, paddingTop: 8, paddingHorizontal: 8,
    flexDirection: "row", backgroundColor: "#0F141E",
    borderTopWidth: 1, borderTopColor: "#242B38",
  },
  tabItem: { flex: 1, alignItems: "center", justifyContent: "center" },
  tabIcon: { color: "#697283", fontSize: 19, height: 24 },
  tabIconActive: { color: "#F3A6C8" },
  tabLabel: { color: "#697283", fontSize: 9, marginTop: 2 },
  tabLabelActive: { color: "#F3A6C8", fontWeight: "800" },
  activeDot: { width: 3, height: 3, borderRadius: 2, backgroundColor: "#F3A6C8", marginTop: 3 },
});

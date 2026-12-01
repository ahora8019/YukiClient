import React, { useState } from "react";
import { SafeAreaView, ScrollView, StatusBar, StyleSheet, Text, View } from "react-native";
import { TabBar } from "./src/components/TabBar";
import { TopBar } from "./src/components/TopBar";
import type { Tab } from "./src/navigation/tabs";
import { HomeScreen } from "./src/screens/HomeScreen";
import { PlaceholderScreen } from "./src/screens/PlaceholderScreen";
import { colors } from "./src/theme/tokens";

/**
 * SakuraCraft launcher shell.
 * UI only: the game runtime is intentionally not connected at this stage.
 */
export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>("Home");

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#0A0D14" />
      <View style={styles.app}>
        <TopBar />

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

        <TabBar activeTab={activeTab} onTabChange={setActiveTab} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  app: { flex: 1, backgroundColor: colors.background },
  content: { flex: 1 },
  contentInner: { paddingHorizontal: 20, paddingTop: 22, paddingBottom: 24 },
  footer: { color: "#555D6B", fontSize: 10, textAlign: "center", letterSpacing: 1.1, marginTop: 24, marginBottom: 6 },
});

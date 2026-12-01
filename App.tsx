import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { LauncherError } from "./src/core/errors/launcher-error";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider, useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, { FadeIn } from "react-native-reanimated";
import { AppProvider, useApp, usePalette } from "./src/state/AppProvider";
import type { SubScreen, Tab } from "./src/navigation/tabs";
import type { ScreenNavigation } from "./src/navigation/tabs";
import { neutral, spacing, typography } from "./src/theme/tokens";
import { TopBar } from "./src/components/TopBar";
import { TabBar } from "./src/components/TabBar";
import { AppIcon } from "./src/components/ui/AppIcon";
import { HomeScreen } from "./src/screens/HomeScreen";
import { createBootstrapController, type BootstrapState } from "./src/services/bootstrap";
import { VersionsScreen } from "./src/screens/VersionsScreen";
import { ProfilesScreen } from "./src/screens/ProfilesScreen";
import { SettingsScreen } from "./src/screens/SettingsScreen";
import { LibraryScreen } from "./src/screens/LibraryScreen";
import { DeviceScreen } from "./src/screens/DeviceScreen";
import { DeviceCompatScreen } from "./src/screens/DeviceCompatScreen";

const SUB_SCREEN_TITLES: Record<SubScreen, string> = {
  Library: "Library",
  Device: "Device",
  Compatibility: "Compatibility",
};

/** Minimal recovery surface: shown only when the core bootstrap failed. */
function BootstrapFailureBanner({
  errors,
  onRetry,
}: {
  errors: readonly LauncherError[];
  onRetry: () => void;
}) {
  return (
    <View style={styles.bootstrapBanner}>
      <Text style={styles.bootstrapBannerText}>
        Launcher core failed to start ({errors[0]?.code ?? "unknown"}).
      </Text>
      <Pressable
        onPress={onRetry}
        accessibilityRole="button"
        accessibilityLabel="Retry launcher core bootstrap"
        hitSlop={10}
        style={({ pressed }) => [styles.bootstrapRetry, pressed && styles.backPressed]}
      >
        <Text style={styles.bootstrapRetryLabel}>Retry</Text>
      </Pressable>
    </View>
  );
}

/** Back header shown while a sub-screen overlay is open. */
function SubScreenHeader({ title, onBack }: { title: string; onBack: () => void }) {
  const palette = usePalette();
  return (
    <View style={styles.subHeader}>
      <Pressable
        onPress={onBack}
        accessibilityRole="button"
        accessibilityLabel="Go back"
        hitSlop={10}
        style={({ pressed }) => [styles.backButton, pressed && styles.backPressed]}
      >
        <AppIcon name="chevron-back" size={20} color={palette.accent} />
        <Text style={[styles.backLabel, { color: palette.accent }]}>Back</Text>
      </Pressable>
      <Text style={styles.subTitle}>{title}</Text>
      <View style={styles.backSpacer} />
    </View>
  );
}

function Shell() {
  const insets = useSafeAreaInsets();
  const { reduceMotion } = useApp();
  const [activeTab, setActiveTab] = useState<Tab>("Home");
  const [subScreen, setSubScreen] = useState<SubScreen | null>(null);

  const openTab = useCallback((tab: Tab) => {
    setSubScreen(null);
    setActiveTab(tab);
  }, []);
  const openSubScreen = useCallback((screen: SubScreen) => setSubScreen(screen), []);
  const closeSubScreen = useCallback(() => setSubScreen(null), []);

  const navigation = useMemo<ScreenNavigation>(
    () => ({ activeTab, subScreen, openTab, openSubScreen, closeSubScreen }),
    [activeTab, subScreen, openTab, openSubScreen, closeSubScreen],
  );

  const content = (() => {
    if (subScreen === "Library") {
      return (
        <View style={styles.contentFill}>
          <SubScreenHeader title={SUB_SCREEN_TITLES.Library} onBack={closeSubScreen} />
          <LibraryScreen />
        </View>
      );
    }
    if (subScreen === "Device") {
      return (
        <View style={styles.contentFill}>
          <SubScreenHeader title={SUB_SCREEN_TITLES.Device} onBack={closeSubScreen} />
          <DeviceScreen />
        </View>
      );
    }
    if (subScreen === "Compatibility") {
      return (
        <View style={styles.contentFill}>
          <SubScreenHeader title={SUB_SCREEN_TITLES.Compatibility} onBack={closeSubScreen} />
          <DeviceCompatScreen />
        </View>
      );
    }
    switch (activeTab) {
      case "Versions":
        return <VersionsScreen navigation={navigation} />;
      case "Profiles":
        return <ProfilesScreen />;
      case "Settings":
        return <SettingsScreen navigation={navigation} />;
      case "Home":
      default:
        return <HomeScreen navigation={navigation} />;
    }
  })();

  return (
    <View style={[styles.app, { backgroundColor: neutral.bg }]}>
      <StatusBar style="light" />
      <View style={{ paddingTop: insets.top, backgroundColor: neutral.bgChrome }}>
        <TopBar />
      </View>

      <Animated.View
        key={`${activeTab}-${subScreen ?? "tab"}`}
        entering={reduceMotion ? undefined : FadeIn.duration(200)}
        style={styles.content}
      >
        {content}
      </Animated.View>

      <View style={{ paddingBottom: insets.bottom, backgroundColor: neutral.bgChrome }}>
        <TabBar activeTab={activeTab} onTabChange={openTab} />
      </View>
    </View>
  );
}

/**
 * SakuraCraft launcher shell.
 * UI only: the game runtime is intentionally not connected at this stage.
 */
export default function App() {
  const bootstrap = useMemo(() => createBootstrapController(), []);
  const [bootstrapState, setBootstrapState] = useState<BootstrapState>(bootstrap.getState());

  // The controller never rejects: every bootstrap failure becomes a recorded
  // "failed" state (banner below) plus a logged error — nothing is dropped.
  useEffect(() => {
    const unsubscribe = bootstrap.subscribe(setBootstrapState);
    void bootstrap.start();
    return unsubscribe;
  }, [bootstrap]);

  return (
    <SafeAreaProvider>
      <AppProvider>
        {bootstrapState.status === "failed" ? (
          <BootstrapFailureBanner
            errors={bootstrapState.errors}
            onRetry={() => {
              void bootstrap.retry();
            }}
          />
        ) : null}
        <Shell />
      </AppProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  app: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
  contentFill: {
    flex: 1,
  },
  subHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: neutral.divider,
    backgroundColor: neutral.bgChrome,
  },
  backButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    minWidth: 72,
  },
  backPressed: {
    opacity: 0.6,
  },
  backLabel: {
    ...typography.body,
    fontWeight: "700",
  },
  subTitle: {
    ...typography.caption,
    color: neutral.textSecondary,
    flex: 1,
    textAlign: "center",
    letterSpacing: 1.4,
    textTransform: "uppercase",
  },
  backSpacer: {
    minWidth: 72,
  },
  bootstrapBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    backgroundColor: neutral.bgChrome,
    borderBottomWidth: 1,
    borderBottomColor: neutral.divider,
  },
  bootstrapBannerText: {
    ...typography.caption,
    color: neutral.textSecondary,
    flex: 1,
  },
  bootstrapRetry: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  bootstrapRetryLabel: {
    ...typography.caption,
    fontWeight: "700",
  },
});

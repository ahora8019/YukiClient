import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Animated, { FadeInDown } from "react-native-reanimated";
import { neutral, radii, spacing, typography } from "../theme/tokens";
import { useApp, usePalette } from "../state/AppProvider";
import type { ScreenNavigation } from "../navigation/tabs";
import { capabilities } from "../services/capabilities";
import { sampleActivity, sampleProfiles, sampleVersions, SAMPLE_BADGE, formatMemory } from "../services/sampleData";
import { Button } from "../components/ui/Button";
import { Panel, Overline } from "../components/ui/Panel";
import { SectionHeader } from "../components/ui/SectionHeader";
import { StatTile } from "../components/ui/StatTile";
import { StatusBadge } from "../components/ui/StatusBadge";
import { ListRow } from "../components/ui/ListRow";
import { QuickCard } from "../components/QuickCard";
import { AppIcon } from "../components/ui/AppIcon";

type HomeScreenProps = {
  navigation: ScreenNavigation;
};

/** Launcher home: identity, launch surface, honest status, summaries, shortcuts. */
export function HomeScreen({ navigation }: HomeScreenProps) {
  const palette = usePalette();
  const { state, reduceMotion } = useApp();
  const entering = reduceMotion ? undefined : FadeInDown.duration(260);

  const selectedVersion =
    sampleVersions.find((v) => v.id === state.selectedVersionId) ?? sampleVersions[0];
  const selectedProfile =
    sampleProfiles.find((p) => p.id === state.selectedProfileId) ?? sampleProfiles[0];

  return (
    <Animated.View entering={entering} style={styles.flex}>
      <ScrollView contentContainerStyle={styles.wrap} showsVerticalScrollIndicator={false}>
      {/* Hero */}
      <Panel elevated style={styles.hero} >
        <View style={styles.heroGlowWrap} pointerEvents="none">
          <LinearGradient
            colors={[palette.accentSoft, palette.accentMuted]}
            style={styles.heroGlow}
            start={{ x: 0.2, y: 0 }}
            end={{ x: 1, y: 1 }}
          />
        </View>
        <Overline color={palette.accent}>MOBILE JAVA EDITION LAUNCHER</Overline>
        <Text style={styles.heroTitle}>
          Your world.{"\n"}Your way.
        </Text>
        <Text style={styles.heroCopy}>
          A focused, honest launcher shell — the runtime engine plugs in later.
        </Text>

        <View style={styles.versionRow}>
          <View style={[styles.versionPill, { borderColor: palette.accentBorder, backgroundColor: palette.accentMuted }]}>
            <AppIcon name="cube" size={13} color={palette.accent} />
            <Text style={[styles.versionText, { color: palette.accentSoft }]} numberOfLines={1}>
              {selectedVersion.name} · {selectedVersion.mcVersion}
            </Text>
          </View>
          <Button
            label="CHANGE"
            variant="ghost"
            size="md"
            accessibilityHint="Opens the Versions screen"
            onPress={() => navigation.openTab("Versions")}
            style={styles.changeButton}
          />
        </View>

        <Button
          label="PLAY"
          variant="primary"
          size="lg"
          fullWidth
          disabled
          icon="play"
          accessibilityHint={capabilities.runtime.description}
          style={styles.playButton}
        />
        <Text style={styles.playHint}>{capabilities.runtime.title}</Text>

        <View style={styles.badgeRow}>
          <StatusBadge kind="notConnected" label="RUNTIME · NOT CONNECTED" />
          <StatusBadge kind="sample" label={`${SAMPLE_BADGE} PROFILE · ${selectedProfile.name.toUpperCase()}`} />
        </View>
      </Panel>

      {/* Device snapshot */}
      <SectionHeader title="DEVICE SNAPSHOT" subtitle="Hardware profiling arrives with the Device Profiler service." />
      <View style={styles.tileRow}>
        <StatTile icon="speedometer" label="PERFORMANCE CLASS" value="—" hint="Not connected" />
        <StatTile icon="hardware-chip" label="MEMORY" value="—" hint="Not connected" />
        <StatTile icon="sparkles" label="GPU" value="—" hint="Not connected" />
      </View>
      <Panel style={styles.profileStrip}>
        <Overline>ACTIVE PROFILE PREVIEW</Overline>
        <Text style={styles.profileName}>{selectedProfile.name}</Text>
        <Text style={styles.profileMeta}>
          {selectedVersion.mcVersion} · {formatMemory(selectedProfile.memoryMb)} · {selectedProfile.description}
        </Text>
      </Panel>

      {/* Recent activity */}
      <SectionHeader
        title="RECENT ACTIVITY"
        action={<StatusBadge kind="sample" />}
      />
      <Panel style={styles.listPanel}>
        {sampleActivity.map((item, i) => (
          <View key={item.id}>
            {i > 0 ? <View style={styles.rowDivider} /> : null}
            <ListRow
              icon={item.icon}
              title={item.title}
              subtitle={`${item.detail} · ${item.time}`}
            />
          </View>
        ))}
        <Text style={styles.footnote}>{capabilities.activity.description}</Text>
      </Panel>

      {/* Shortcuts */}
      <SectionHeader title="SHORTCUTS" />
      <View style={styles.grid}>
        <QuickCard
          icon="folder"
          title="Library"
          detail="Mods & resource packs"
          onPress={() => navigation.openSubScreen("Library")}
        />
        <QuickCard
          icon="phone-portrait"
          title="Device"
          detail="Hardware overview"
          onPress={() => navigation.openSubScreen("Device")}
        />
        <QuickCard
          icon="speedometer"
          title="Compatibility"
          detail="Analyze device fitness"
          onPress={() => navigation.openSubScreen("Compatibility")}
        />
      </View>
      </ScrollView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  wrap: { paddingBottom: spacing.xxl },
  hero: {
    overflow: "hidden",
    padding: spacing.xl,
  },
  heroGlowWrap: {
    position: "absolute",
    top: -70,
    right: -60,
  },
  heroGlow: {
    width: 200,
    height: 200,
    borderRadius: 100,
    opacity: 0.16,
  },
  heroTitle: {
    ...typography.display,
    color: neutral.textPrimary,
    marginTop: spacing.lg,
  },
  heroCopy: {
    ...typography.bodySmall,
    color: neutral.textSecondary,
    marginTop: spacing.sm,
    maxWidth: 250,
  },
  versionRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: spacing.xl,
    gap: spacing.sm,
  },
  versionPill: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    borderWidth: 1,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm + 2,
  },
  versionText: {
    ...typography.caption,
    flexShrink: 1,
  },
  changeButton: {
    marginLeft: spacing.xs,
  },
  playButton: {
    marginTop: spacing.xl,
  },
  playHint: {
    ...typography.caption,
    color: neutral.textTertiary,
    textAlign: "center",
    marginTop: spacing.md,
  },
  badgeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    marginTop: spacing.lg,
  },
  tileRow: {
    flexDirection: "row",
    gap: spacing.sm,
    flexWrap: "wrap",
  },
  profileStrip: {
    marginTop: spacing.md,
  },
  profileName: {
    ...typography.subtitle,
    color: neutral.textPrimary,
    marginTop: spacing.sm,
  },
  profileMeta: {
    ...typography.caption,
    color: neutral.textTertiary,
    marginTop: spacing.xs,
  },
  listPanel: {
    paddingVertical: spacing.sm,
  },
  rowDivider: {
    height: 1,
    backgroundColor: neutral.divider,
    marginHorizontal: spacing.md,
  },
  footnote: {
    ...typography.caption,
    color: neutral.textTertiary,
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.md,
    paddingTop: spacing.sm,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 0,
  },
});

import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { neutral, radii, spacing, typography } from "../theme/tokens";
import { useApp, useAppActions, usePalette } from "../state/AppProvider";
import { settingFromSwitch } from "../state/reduce-motion";
import {
  accentThemes,
  type AccentId,
} from "../theme/themes";
import type { ScreenNavigation } from "../navigation/tabs";
import { capabilities } from "../services/capabilities";
import { APP_VERSION } from "../services/app-version";
import { Button } from "../components/ui/Button";
import { Panel, Overline } from "../components/ui/Panel";
import { SectionHeader } from "../components/ui/SectionHeader";
import { StatusBadge } from "../components/ui/StatusBadge";
import { SegmentedControl, type SegmentOption } from "../components/ui/SegmentedControl";
import { SwitchRow } from "../components/ui/SwitchRow";
import { ListRow } from "../components/ui/ListRow";
import { AppIcon } from "../components/ui/AppIcon";

const presetOptions: readonly SegmentOption<"performance" | "balanced" | "quality">[] = [
  { value: "performance", label: "Performance" },
  { value: "balanced", label: "Balanced" },
  { value: "quality", label: "Quality" },
];

const sensitivityOptions: readonly SegmentOption<"low" | "medium" | "high">[] = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
];

const scaleOptions: readonly SegmentOption<"compact" | "default" | "large">[] = [
  { value: "compact", label: "Compact" },
  { value: "default", label: "Default" },
  { value: "large", label: "Large" },
];

const ACCENT_IDS = Object.keys(accentThemes) as AccentId[];

type SettingsScreenProps = {
  navigation: ScreenNavigation;
};

/** Settings surface. Appearance changes apply live; other preferences are
 *  session previews until the settings service persists them. */
export function SettingsScreen({ navigation }: SettingsScreenProps) {
  const palette = usePalette();
  const { state, reduceMotion } = useApp();
  const actions = useAppActions();
  const entering = reduceMotion ? undefined : FadeInDown.duration(260);

  return (
    <Animated.View entering={entering} style={styles.flex}>
      <ScrollView contentContainerStyle={styles.wrap} showsVerticalScrollIndicator={false}>
      <SectionHeader
        title="SETTINGS"
        subtitle="Shape the launcher around the way you play."
        action={<StatusBadge kind="planned" label="SESSION PREVIEW" />}
      />

      {/* Appearance */}
      <Panel>
        <Overline color={palette.accent}>APPEARANCE</Overline>
        <Text style={styles.accentLabel}>Accent theme · applies live</Text>
        <View style={styles.swatchRow}>
          {ACCENT_IDS.map((id) => {
            const theme = accentThemes[id];
            const active = state.accentId === id;
            return (
              <Pressable
                key={id}
                onPress={() => actions.setAccent(id)}
                accessibilityRole="button"
                accessibilityLabel={`Accent theme ${theme.label}`}
                accessibilityState={{ selected: active }}
                style={styles.swatchWrap}
              >
                <View
                  style={[
                    styles.swatch,
                    { backgroundColor: theme.accent },
                    active && { borderColor: theme.accentSoft, borderWidth: 3 },
                  ]}
                >
                  {active ? <AppIcon name="checkmark" size={16} color={theme.onAccent} /> : null}
                </View>
                <Text style={[styles.swatchLabel, active && { color: palette.textPrimary }]}>
                  {theme.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.divider} />
        <SwitchRow
          title="Reduce motion"
          description="Minimise transitions and press animations."
          value={reduceMotion}
          onValueChange={(v) => actions.setReduceMotion(settingFromSwitch(v))}
        />
        <View style={styles.divider} />
        <ListRow
          icon="moon"
          title="Dark theme"
          subtitle="Sakura Client is dark-first by design."
          right={<StatusBadge kind="info" label="LOCKED" />}
        />
      </Panel>

      {/* Performance */}
      <SectionHeader title="PERFORMANCE" subtitle="Preview preferences for the future Performance Engine." />
      <Panel>
        <Overline>OPTIMIZATION PRESET</Overline>
        <View style={styles.segmentWrap}>
          <SegmentedControl
            options={presetOptions}
            value={state.performancePreset}
            onChange={actions.setPerformancePreset}
            accessibilityLabelPrefix="Preset"
          />
        </View>
        <Text style={styles.hint}>Stored for this session only. Engine integration is pending.</Text>
      </Panel>

      {/* Controls */}
      <SectionHeader title="CONTROLS" subtitle="Touch control preferences for the future Input Engine." />
      <Panel>
        <Overline>LOOK SENSITIVITY</Overline>
        <View style={styles.segmentWrap}>
          <SegmentedControl
            options={sensitivityOptions}
            value={state.sensitivity}
            onChange={actions.setSensitivity}
            accessibilityLabelPrefix="Sensitivity"
          />
        </View>
        <View style={styles.divider} />
        <Overline>CONTROL SCALE</Overline>
        <View style={styles.segmentWrap}>
          <SegmentedControl
            options={scaleOptions}
            value={state.controlScale}
            onChange={actions.setControlScale}
            accessibilityLabelPrefix="Scale"
          />
        </View>
        <Text style={styles.hint}>Applied when the input engine connects.</Text>
      </Panel>

      {/* General */}
      <SectionHeader title="GENERAL" />
      <Panel>
        <SwitchRow
          title="Notifications"
          description="Release notes and download updates."
          value={state.notifications}
          onValueChange={actions.setNotifications}
        />
        <View style={styles.divider} />
        <ListRow
          icon="language"
          title="Language"
          subtitle="English"
          right={<StatusBadge kind="info" label="MORE LATER" />}
        />
        <View style={styles.divider} />
        <Button
          label="RESET SESSION STATE"
          variant="ghost"
          icon="refresh"
          onPress={actions.resetSession}
          accessibilityHint="Resets accent, selections and preferences for this session"
          style={styles.resetButton}
        />
      </Panel>

      {/* About */}
      <SectionHeader title="ABOUT" />
      <Panel elevated>
        <View style={styles.aboutHeader}>
          <View style={[styles.aboutMark, { backgroundColor: palette.accent }]}>
            <Text style={[styles.aboutMarkText, { color: palette.onAccent }]}>桜</Text>
          </View>
          <View style={styles.aboutTitleWrap}>
            <Text style={styles.aboutTitle}>Sakura Client</Text>
            <Text style={styles.aboutVersion}>v{APP_VERSION} · Launcher UI preview</Text>
          </View>
          <StatusBadge kind="sample" label="PREVIEW" />
        </View>
        <View style={styles.divider} />
        <ListRow icon="logo-github" title="ahora8019/SakuraCraft" subtitle="Private repository · GitHub" />
        <ListRow icon="cube" title="Expo SDK 54 · React Native 0.81.5" subtitle="TypeScript · New Architecture" />
        <View style={styles.badgeRow}>
          <StatusBadge kind="notConnected" label={capabilities.runtime.title.toUpperCase()} />
          <StatusBadge kind="planned" label="ENGINE TRACK · SEPARATE" />
        </View>
        <Text style={styles.hint}>{capabilities.settings.description}</Text>
      </Panel>
      </ScrollView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  wrap: { paddingBottom: spacing.xxl },
  accentLabel: {
    ...typography.caption,
    color: neutral.textSecondary,
    marginTop: spacing.sm,
  },
  swatchRow: {
    flexDirection: "row",
    gap: spacing.xl,
    marginTop: spacing.lg,
  },
  swatchWrap: {
    alignItems: "center",
    gap: spacing.sm,
  },
  swatch: {
    width: 44,
    height: 44,
    borderRadius: radii.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  swatchLabel: {
    ...typography.caption,
    color: neutral.textTertiary,
  },
  divider: {
    height: 1,
    backgroundColor: neutral.divider,
    marginVertical: spacing.md,
  },
  segmentWrap: {
    marginTop: spacing.md,
  },
  hint: {
    ...typography.caption,
    color: neutral.textTertiary,
    marginTop: spacing.md,
  },
  resetButton: {
    alignSelf: "flex-start",
    marginTop: spacing.sm,
  },
  aboutHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  aboutMark: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    alignItems: "center",
    justifyContent: "center",
  },
  aboutMarkText: { fontSize: 22, fontWeight: "800" },
  aboutTitleWrap: { flex: 1 },
  aboutTitle: {
    ...typography.subtitle,
    color: neutral.textPrimary,
  },
  aboutVersion: {
    ...typography.caption,
    color: neutral.textTertiary,
    marginTop: 2,
  },
  badgeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    marginTop: spacing.lg,
  },
});

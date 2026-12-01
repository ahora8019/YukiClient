import React, { useCallback, useEffect, useMemo, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import type { CompatibilityLevel } from "../contracts/compatibility";
import type { Available } from "../shared/types";
import { neutral, radii, spacing, typography } from "../theme/tokens";
import { useApp, usePalette } from "../state/AppProvider";
import { createDeviceCompatService, type DeviceCompatSnapshot } from "../services/deviceCompat";
import { ReactNativeDeviceInfoProvider } from "../platform/rn-device-info";
import { Button } from "../components/ui/Button";
import { Panel, Overline } from "../components/ui/Panel";
import { SectionHeader } from "../components/ui/SectionHeader";
import { StatTile } from "../components/ui/StatTile";
import { StatusBadge, type BadgeKind } from "../components/ui/StatusBadge";

/**
 * Device Compatibility Analyzer screen.
 *
 * Every value shown here comes from the injected device-info provider:
 * collected facts render as data, anything else renders as an explicit
 * "Unknown" state — never as a fabricated number.
 */

const LEVEL_BADGE: Record<CompatibilityLevel, BadgeKind> = {
  compatible: "success",
  limited: "warning",
  unsupported: "notConnected",
  undetermined: "info",
};

const LEVEL_LABEL: Record<CompatibilityLevel, string> = {
  compatible: "COMPATIBLE",
  limited: "LIMITED",
  unsupported: "UNSUPPORTED",
  undetermined: "UNDETERMINED",
};

function valueText(value: Available<string | number | readonly string[]>): string {
  if (value.available) {
    return Array.isArray(value.value) ? value.value.join(", ") : String(value.value);
  }
  return `Unknown · ${value.reason}`;
}

function BulletList({ items }: { items: readonly string[] }) {
  const palette = usePalette();
  if (items.length === 0) {
    return <Text style={styles.emptyLine}>Nothing reported.</Text>;
  }
  return (
    <View>
      {items.map((line) => (
        <View key={line} style={styles.bulletRow}>
          <View style={[styles.bulletDot, { backgroundColor: palette.accent }]} />
          <Text style={styles.bulletText}>{line}</Text>
        </View>
      ))}
    </View>
  );
}

export function DeviceCompatScreen() {
  const palette = usePalette();
  const { reduceMotion } = useApp();
  const service = useMemo(() => createDeviceCompatService(new ReactNativeDeviceInfoProvider()), []);
  const [snapshot, setSnapshot] = useState<DeviceCompatSnapshot | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const entering = reduceMotion ? undefined : FadeInDown.duration(260);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    setError(null);
    try {
      setSnapshot(await service.refresh());
    } catch (thrown) {
      setError(thrown instanceof Error ? thrown.message : "Device information collection failed");
    } finally {
      setRefreshing(false);
    }
  }, [service]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const report = snapshot?.report;
  const profile = snapshot?.profile;

  return (
    <Animated.View entering={entering} style={styles.flex}>
      <ScrollView contentContainerStyle={styles.wrap} showsVerticalScrollIndicator={false}>
        <SectionHeader
          title="COMPATIBILITY"
          subtitle="Hardware analysis for Minecraft Java. Guidance only — not an FPS estimate or a launch guarantee."
        />

        {/* Score & level */}
        <Panel elevated>
          <View style={styles.scoreRow}>
            <View style={styles.scoreBlock}>
              <Overline color={palette.accent}>COMPATIBILITY SCORE</Overline>
              <Text
                style={styles.scoreValue}
                accessibilityLabel={
                  report?.score != null ? `Compatibility score ${report.score} of 100` : "Score unavailable"
                }
              >
                {report?.score != null ? report.score : "—"}
              </Text>
              <Text style={styles.scoreHint}>
                {report?.score != null
                  ? "of 100 · weighted over known data"
                  : "No definitive score without essential hardware data"}
              </Text>
            </View>
            <View style={styles.levelBlock}>
              {report ? (
                <StatusBadge kind={LEVEL_BADGE[report.level]} label={LEVEL_LABEL[report.level]} />
              ) : (
                <StatusBadge kind="planned" label="COLLECTING" />
              )}
            </View>
          </View>
          {error ? (
            <Text style={[styles.errorLine]} accessibilityRole="alert">
              {error}
            </Text>
          ) : null}
          <Button
            label={refreshing ? "REFRESHING…" : "REFRESH ANALYSIS"}
            variant="secondary"
            icon="refresh"
            onPress={() => {
              if (!refreshing) void refresh();
            }}
            accessibilityHint="Recollects device information and reruns the analysis"
            style={styles.refreshButton}
          />
        </Panel>

        {/* Device overview */}
        <SectionHeader title="DEVICE OVERVIEW" />
        <Panel>
          <View style={styles.tileGrid}>
            <StatTile
              icon="phone-portrait-outline"
              label="Model"
              hint={profile ? valueText(profile.model) : "not collected"}
              value={profile && profile.model.available ? profile.model.value : "Unknown"}
            />
            <StatTile
              icon="globe-outline"
              label="Operating system"
              value={
                profile && profile.osFamily.available
                  ? `${profile.osFamily.value} ${profile.osVersion.available ? profile.osVersion.value : ""}`.trim()
                  : "Unknown"
              }
              hint={
                profile
                  ? `version: ${valueText(profile.osVersion)}`
                  : "not collected"
              }
            />
          </View>
          <Text style={styles.footnote}>
            {report?.collectedAt
              ? `Collected at ${report.collectedAt}`
              : "Device facts are collected on demand; nothing is invented."}
          </Text>
        </Panel>

        {/* CPU */}
        <SectionHeader title="CPU" subtitle="Core count and architecture feed the scoring model." />
        <Panel>
          <View style={styles.tileGrid}>
            <StatTile
              icon="hardware-chip-outline"
              label="Cores"
              value={profile && profile.cpuCores.available ? String(profile.cpuCores.value) : "Unknown"}
              hint={profile ? valueText(profile.cpuCores) : "needs native adapter"}
            />
            <StatTile
              icon="layers-outline"
              label="Architecture"
              value={
                profile && profile.cpuArchitecture.available ? profile.cpuArchitecture.value : "Unknown"
              }
              hint={profile ? valueText(profile.cpuArchitecture) : "needs native adapter"}
            />
          </View>
        </Panel>

        {/* RAM */}
        <SectionHeader title="MEMORY" />
        <Panel>
          <View style={styles.tileGrid}>
            <StatTile
              icon="speedometer-outline"
              label="Total RAM"
              value={
                profile && profile.totalMemoryMb.available ? `${profile.totalMemoryMb.value} MB` : "Unknown"
              }
              hint={profile ? valueText(profile.totalMemoryMb) : "needs native adapter"}
            />
            <StatTile
              icon="pulse-outline"
              label="Free RAM"
              value={
                profile && profile.freeMemoryMb.available ? `${profile.freeMemoryMb.value} MB` : "Unknown"
              }
              hint={profile ? valueText(profile.freeMemoryMb) : "needs native adapter"}
            />
          </View>
        </Panel>

        {/* GPU */}
        <SectionHeader title="GRAPHICS" subtitle="GPU facts require the native device adapter." />
        <Panel>
          <View style={styles.tileGrid}>
            <StatTile
              icon="image-outline"
              label="GPU renderer"
              value={profile && profile.gpuRenderer.available ? profile.gpuRenderer.value : "Unknown"}
              hint={profile ? valueText(profile.gpuRenderer) : "needs native adapter"}
            />
            <StatTile
              icon="grid-outline"
              label="Graphics APIs"
              value={
                profile && profile.graphicsApis.available
                  ? valueText(profile.graphicsApis)
                  : "Unknown"
              }
              hint={profile ? valueText(profile.graphicsApis) : "needs native adapter"}
            />
          </View>
        </Panel>

        {/* Analysis breakdown */}
        {report ? (
          <>
            <SectionHeader title="ANALYSIS" subtitle="What the collected data says — and what it does not." />
            <Panel>
              <Overline color={palette.accent}>STRENGTHS</Overline>
              <BulletList items={report.strengths} />
              <View style={styles.divider} />
              <Overline color={palette.warning}>LIMITATIONS</Overline>
              <BulletList items={report.limitations} />
              <View style={styles.divider} />
              <Overline>WARNINGS</Overline>
              <BulletList items={report.warnings} />
              <View style={styles.divider} />
              <Overline>MISSING INFORMATION</Overline>
              <BulletList items={report.missingInformation} />
            </Panel>

            <SectionHeader title="RECOMMENDATIONS" />
            <Panel>
              <BulletList items={report.recommendations} />
              <View style={styles.divider} />
              <Text style={styles.footnote}>
                The score is a documented heuristic over known criteria only. It is not a measured
                FPS value and not a guarantee that Minecraft Java will run on this device.
              </Text>
            </Panel>
          </>
        ) : (
          <Panel>
            <Text style={styles.footnote}>
              {error ? "Analysis unavailable — retry with the button above." : "Collecting device information…"}
            </Text>
          </Panel>
        )}
      </ScrollView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  wrap: { paddingBottom: spacing.xxl },
  scoreRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  scoreBlock: { flex: 1 },
  scoreValue: {
    ...typography.display,
    fontSize: 44,
    color: neutral.textPrimary,
    marginTop: spacing.xs,
  },
  scoreHint: {
    ...typography.caption,
    color: neutral.textSecondary,
    marginTop: spacing.xs,
  },
  levelBlock: { paddingTop: spacing.sm },
  errorLine: {
    ...typography.caption,
    color: neutral.textSecondary,
    marginTop: spacing.md,
  },
  refreshButton: { marginTop: spacing.md },
  tileGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  footnote: {
    ...typography.caption,
    color: neutral.textSecondary,
    marginTop: spacing.md,
    lineHeight: 18,
  },
  divider: {
    height: 1,
    backgroundColor: neutral.divider,
    marginVertical: spacing.md,
  },
  bulletRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  bulletDot: {
    width: 6,
    height: 6,
    borderRadius: radii.pill,
    marginTop: 6,
  },
  bulletText: {
    ...typography.body,
    color: neutral.textSecondary,
    flex: 1,
  },
  emptyLine: {
    ...typography.caption,
    color: neutral.textSecondary,
    marginTop: spacing.sm,
  },
});

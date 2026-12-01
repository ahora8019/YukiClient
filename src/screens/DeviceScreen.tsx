import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import Animated, { FadeInRight } from "react-native-reanimated";
import { neutral, spacing, typography } from "../theme/tokens";
import { useApp, usePalette } from "../state/AppProvider";
import { capabilities } from "../services/capabilities";
import { Panel, Overline } from "../components/ui/Panel";
import { SectionHeader } from "../components/ui/SectionHeader";
import { StatTile } from "../components/ui/StatTile";
import { FeatureState } from "../components/FeatureState";

/**
 * Device dashboard sub-screen. The layout shows exactly what the Device
 * Profiler will report — every value stays honest ("—") until it connects.
 */
export function DeviceScreen() {
  const palette = usePalette();
  const { reduceMotion } = useApp();
  const entering = reduceMotion ? undefined : FadeInRight.duration(280);

  return (
    <Animated.View entering={entering} style={styles.flex}>
      <ScrollView contentContainerStyle={styles.wrap} showsVerticalScrollIndicator={false}>
      <Panel>
        <Overline color={palette.accent}>DEVICE DASHBOARD</Overline>
        <Text style={styles.title}>Hardware overview</Text>
        <Text style={styles.subtitle}>
          Automatic profiling will classify this device and recommend launcher settings.
        </Text>
      </Panel>

      <SectionHeader title="PROFILER OUTPUT" subtitle="All values are reported by the Device Profiler service." />
      <View style={styles.tileRow}>
        <StatTile icon="phone-portrait" label="DEVICE" value="—" hint="Not connected" />
        <StatTile icon="hardware-chip" label="CPU" value="—" hint="Not connected" />
        <StatTile icon="sparkles" label="GPU" value="—" hint="Not connected" />
      </View>
      <View style={styles.tileRow}>
        <StatTile icon="server" label="RAM" value="—" hint="Not connected" />
        <StatTile icon="speedometer" label="PERF CLASS" value="—" hint="Not connected" />
        <StatTile icon="layers" label="OS / ARCH" value="—" hint="Not connected" />
      </View>

      <FeatureState capability={capabilities.device} />
      </ScrollView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  wrap: { paddingBottom: spacing.xxl },
  title: {
    ...typography.title,
    color: neutral.textPrimary,
    marginTop: spacing.sm,
  },
  subtitle: {
    ...typography.bodySmall,
    color: neutral.textSecondary,
    marginTop: spacing.sm,
  },
  tileRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
});

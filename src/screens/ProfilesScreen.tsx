import React, { useCallback, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { neutral, radii, spacing, typography } from "../theme/tokens";
import { useApp, useAppActions, usePalette } from "../state/AppProvider";
import { capabilities } from "../services/capabilities";
import {
  formatMemory,
  memoryOptionsMb,
  sampleProfiles,
  sampleVersions,
  SAMPLE_BADGE,
  type SampleProfile,
} from "../services/sampleData";
import { Button } from "../components/ui/Button";
import { Panel, Overline } from "../components/ui/Panel";
import { SectionHeader } from "../components/ui/SectionHeader";
import { StatusBadge } from "../components/ui/StatusBadge";
import { SegmentedControl, type SegmentOption } from "../components/ui/SegmentedControl";
import { AppIcon } from "../components/ui/AppIcon";

const memoryOptions: readonly SegmentOption<number>[] = memoryOptionsMb.map((mb) => ({
  value: mb,
  label: formatMemory(mb),
}));

/** Profile management surface. Profiles are labelled samples; the profile
 *  service and runtime memory allocation are not connected yet. */
export function ProfilesScreen() {
  const palette = usePalette();
  const { state, reduceMotion } = useApp();
  const actions = useAppActions();
  const entering = reduceMotion ? undefined : FadeInDown.duration(260);

  // Per-card memory preview lives in component state for this session only.
  const [memoryPreview, setMemoryPreview] = useState<Record<string, number>>(() =>
    Object.fromEntries(sampleProfiles.map((p) => [p.id, p.memoryMb])),
  );

  const setMemory = useCallback((id: string, mb: number) => {
    setMemoryPreview((prev) => ({ ...prev, [id]: mb }));
  }, []);

  const renderItem = useCallback(
    ({ item }: { item: SampleProfile }) => {
      const selected = item.id === state.selectedProfileId;
      const version = sampleVersions.find((v) => v.id === item.versionId);
      return (
        <Pressable
          onPress={() => actions.selectProfile(item.id)}
          accessibilityRole="button"
          accessibilityLabel={`Select profile ${item.name}`}
          accessibilityState={{ selected }}
          style={({ pressed }) => [
            styles.card,
            selected && { borderColor: palette.accent, backgroundColor: palette.accentMuted },
            pressed && styles.cardPressed,
          ]}
        >
          <View style={styles.cardHeader}>
            <View style={[styles.cardIcon, { backgroundColor: palette.accentMuted, borderColor: palette.accentBorder }]}>
              <AppIcon name={item.icon} size={17} color={palette.accent} />
            </View>
            <View style={styles.cardTitleWrap}>
              <Text style={styles.cardTitle} numberOfLines={1}>
                {item.name}
              </Text>
              <Text style={styles.cardMeta} numberOfLines={1}>
                {item.description}
              </Text>
            </View>
            <StatusBadge
              kind={selected ? "selected" : "sample"}
              label={selected ? "ACTIVE" : SAMPLE_BADGE}
            />
          </View>

          <View style={styles.metaRow}>
            <AppIcon name="layers" size={13} color={neutral.textTertiary} />
            <Text style={styles.metaText}>
              {version ? `${version.name} · ${version.mcVersion}` : "Unknown version"}
            </Text>
          </View>

          <View style={styles.memoryBlock}>
            <Overline>MEMORY ALLOCATION · PREVIEW</Overline>
            <View style={styles.segmentWrap}>
              <SegmentedControl
                options={memoryOptions}
                value={memoryPreview[item.id] ?? item.memoryMb}
                onChange={(mb) => setMemory(item.id, mb)}
                accessibilityLabelPrefix="Memory"
              />
            </View>
            <Text style={styles.hint}>Applies when the runtime connects. Not persisted yet.</Text>
          </View>
        </Pressable>
      );
    },
    [actions, memoryPreview, palette, setMemory, state.selectedProfileId],
  );

  const header = (
    <SectionHeader
      title="PROFILES"
      subtitle="Independent setups per play style."
      action={
        <Button
          label="NEW"
          size="md"
          variant="secondary"
          icon="add"
          disabled
          accessibilityHint={capabilities.profiles.description}
        />
      }
    />
  );

  const footer = (
    <Panel style={styles.notePanel}>
      <Overline color={palette.accent}>COMING WITH THE PROFILE SERVICE</Overline>
      <Text style={styles.noteText}>
        Visual customization (per-profile accents and banners), runtime binding and persistent
        memory settings will be wired to real services — until then these cards are clearly
        labelled samples.
      </Text>
      <View style={styles.badgeRow}>
        <StatusBadge kind="notConnected" label="PROFILE SERVICE · NOT CONNECTED" />
        <StatusBadge kind="sample" />
      </View>
    </Panel>
  );

  return (
    <Animated.View entering={entering} style={styles.flex}>
      <FlatList
        data={sampleProfiles}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.wrap}
        ListHeaderComponent={header}
        ListFooterComponent={footer}
        ItemSeparatorComponent={() => <View style={{ height: spacing.md }} />}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  wrap: { paddingBottom: spacing.xxl },
  card: {
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: neutral.border,
    backgroundColor: neutral.surface,
    padding: spacing.lg,
  },
  cardPressed: {
    backgroundColor: neutral.surfaceRaised,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  cardIcon: {
    width: 36,
    height: 36,
    borderRadius: radii.sm,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitleWrap: { flex: 1 },
  cardTitle: {
    ...typography.subtitle,
    color: neutral.textPrimary,
  },
  cardMeta: {
    ...typography.caption,
    color: neutral.textTertiary,
    marginTop: 2,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  metaText: {
    ...typography.caption,
    color: neutral.textSecondary,
  },
  memoryBlock: {
    marginTop: spacing.lg,
  },
  segmentWrap: {
    marginTop: spacing.md,
  },
  hint: {
    ...typography.caption,
    color: neutral.textTertiary,
    marginTop: spacing.sm,
  },
  notePanel: {
    marginTop: spacing.xl,
  },
  noteText: {
    ...typography.bodySmall,
    color: neutral.textSecondary,
    marginTop: spacing.sm,
  },
  badgeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    marginTop: spacing.lg,
  },
});

import React, { useCallback, useMemo, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { neutral, radii, spacing, typography } from "../theme/tokens";
import { useApp, useAppActions, usePalette } from "../state/AppProvider";
import type { ScreenNavigation } from "../navigation/tabs";
import { capabilities } from "../services/capabilities";
import { sampleVersions, SAMPLE_BADGE, type LoaderName, type SampleVersion, type VersionKind } from "../services/sampleData";
import { Button } from "../components/ui/Button";
import { Panel, Overline } from "../components/ui/Panel";
import { SectionHeader } from "../components/ui/SectionHeader";
import { StatusBadge } from "../components/ui/StatusBadge";
import { AppIcon } from "../components/ui/AppIcon";
import { FeatureState } from "../components/FeatureState";

type FilterKey = "all" | VersionKind;

const FILTERS: readonly { key: FilterKey; label: string }[] = [
  { key: "all", label: "All" },
  { key: "release", label: "Release" },
  { key: "modded", label: "Modded" },
  { key: "snapshot", label: "Snapshot" },
];

const LOADERS: readonly LoaderName[] = ["Fabric", "Forge", "NeoForge", "Quilt"];

const KIND_LABEL: Record<VersionKind, string> = {
  release: "RELEASE",
  snapshot: "SNAPSHOT",
  modded: "MODDED",
};

type VersionsScreenProps = {
  navigation: ScreenNavigation;
};

/** Version management surface. The catalog is labelled sample data — the
 *  real version service is not connected yet. */
export function VersionsScreen({ navigation }: VersionsScreenProps) {
  const palette = usePalette();
  const { state, reduceMotion } = useApp();
  const actions = useAppActions();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<FilterKey>("all");
  const [showAddPanel, setShowAddPanel] = useState(false);
  const entering = reduceMotion ? undefined : FadeInDown.duration(260);

  const data = useMemo(() => {
    const q = query.trim().toLowerCase();
    return sampleVersions.filter((v) => {
      if (filter !== "all" && v.kind !== filter) return false;
      if (!q) return true;
      return (
        v.name.toLowerCase().includes(q) ||
        v.mcVersion.toLowerCase().includes(q) ||
        (v.loader ?? "").toLowerCase().includes(q)
      );
    });
  }, [query, filter]);

  const renderItem = useCallback(
    ({ item }: { item: SampleVersion }) => {
      const selected = item.id === state.selectedVersionId;
      return (
        <Pressable
          onPress={() => actions.selectVersion(item.id)}
          accessibilityRole="button"
          accessibilityLabel={`Select ${item.name}`}
          accessibilityState={{ selected }}
          style={({ pressed }) => [
            styles.card,
            selected && { borderColor: palette.accent, backgroundColor: palette.accentMuted },
            pressed && styles.cardPressed,
          ]}
        >
          <View style={styles.cardHeader}>
            <View style={[styles.cardIcon, { backgroundColor: palette.accentMuted, borderColor: palette.accentBorder }]}>
              <AppIcon name="cube" size={16} color={palette.accent} />
            </View>
            <View style={styles.cardTitleWrap}>
              <Text style={styles.cardTitle} numberOfLines={1}>
                {item.name}
              </Text>
              <Text style={styles.cardMeta}>
                Minecraft {item.mcVersion} · {item.sizeMb} MB
              </Text>
            </View>
            <AppIcon
              name={selected ? "checkmark-circle" : "ellipse-outline"}
              size={20}
              color={selected ? palette.accent : neutral.textDisabled}
            />
          </View>

          <View style={styles.badgeRow}>
            <StatusBadge kind={selected ? "selected" : "sample"} label={selected ? "SELECTED" : SAMPLE_BADGE} />
            <StatusBadge kind="info" label={KIND_LABEL[item.kind]} />
            {item.loader ? <StatusBadge kind="planned" label={item.loader.toUpperCase()} /> : null}
            <StatusBadge kind="notConnected" label="NOT INSTALLED" />
          </View>

          <Text style={styles.cardNote}>{item.note}</Text>
        </Pressable>
      );
    },
    [actions, palette, state.selectedVersionId],
  );

  const header = (
    <View>
      <SectionHeader
        title="VERSIONS"
        subtitle="Browse, select and manage Minecraft versions."
        action={
          <Button
            label="ADD"
            size="md"
            variant="secondary"
            icon="add"
            onPress={() => setShowAddPanel((v) => !v)}
            accessibilityHint="Shows the version service state"
          />
        }
      />

      {showAddPanel ? (
        <Panel style={styles.addPanel}>
          <Overline color={palette.accent}>ADD VERSION</Overline>
          <FeatureState capability={capabilities.versions} />
        </Panel>
      ) : null}

      <View style={styles.searchRow}>
        <View style={styles.searchBox}>
          <AppIcon name="search" size={15} color={neutral.textTertiary} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search sample catalog…"
            placeholderTextColor={neutral.textDisabled}
            style={styles.searchInput}
            accessibilityLabel="Search versions"
            autoCapitalize="none"
            autoCorrect={false}
          />
          {query.length > 0 ? (
            <Pressable onPress={() => setQuery("")} accessibilityLabel="Clear search" hitSlop={8}>
              <AppIcon name="close-circle" size={16} color={neutral.textTertiary} />
            </Pressable>
          ) : null}
        </View>
      </View>

      <View style={styles.filterRow}>
        {FILTERS.map((f) => {
          const active = filter === f.key;
          return (
            <Pressable
              key={f.key}
              onPress={() => setFilter(f.key)}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              accessibilityLabel={`Filter ${f.label}`}
              style={[
                styles.chip,
                active && { backgroundColor: palette.accentMuted, borderColor: palette.accentBorder },
              ]}
            >
              <Text style={[styles.chipText, active && { color: palette.accent }]}>{f.label}</Text>
            </Pressable>
          );
        })}
        <View style={styles.chipSpacer}>
          <StatusBadge kind="sample" />
        </View>
      </View>
    </View>
  );

  const footer = (
    <View>
      <SectionHeader title="MOD LOADER SUPPORT" subtitle={capabilities.modLoaders.description} />
      <Panel>
        <View style={styles.badgeRow}>
          {LOADERS.map((loader) => (
            <View key={loader} style={[styles.loaderChip, { borderColor: neutral.border }]}>
              <AppIcon name="extension-puzzle" size={13} color={neutral.textTertiary} />
              <Text style={styles.loaderText}>{loader}</Text>
              <StatusBadge kind="planned" />
            </View>
          ))}
        </View>
        <Text style={styles.footnote}>
          Loader integration depends on the runtime pipeline and will ship after the launcher core.
        </Text>
      </Panel>

      <Text style={styles.footnote}>{capabilities.versions.description}</Text>
    </View>
  );

  return (
    <Animated.View entering={entering} style={styles.flex}>
      <FlatList
        data={data}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.wrap}
        ListHeaderComponent={header}
        ListFooterComponent={footer}
        ItemSeparatorComponent={() => <View style={{ height: spacing.md }} />}
        ListEmptyComponent={
          <Panel style={styles.emptyPanel}>
            <Text style={styles.emptyText}>No sample versions match this filter.</Text>
          </Panel>
        }
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  wrap: { paddingBottom: spacing.xxl },
  addPanel: { marginBottom: spacing.lg },
  searchRow: {
    flexDirection: "row",
    marginBottom: spacing.md,
  },
  searchBox: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    backgroundColor: neutral.surfaceSunken,
    borderWidth: 1,
    borderColor: neutral.border,
    borderRadius: radii.md,
    paddingHorizontal: spacing.lg,
    minHeight: 44,
  },
  searchInput: {
    flex: 1,
    color: neutral.textPrimary,
    fontSize: 13,
    paddingVertical: spacing.sm,
  },
  filterRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  chip: {
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: neutral.border,
    backgroundColor: neutral.surface,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  chipText: {
    ...typography.caption,
    color: neutral.textSecondary,
  },
  chipSpacer: { marginLeft: "auto" },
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
    width: 34,
    height: 34,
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
  badgeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  cardNote: {
    ...typography.caption,
    color: neutral.textSecondary,
    marginTop: spacing.md,
  },
  emptyPanel: {
    alignItems: "center",
    paddingVertical: spacing.xxl,
  },
  emptyText: {
    ...typography.bodySmall,
    color: neutral.textTertiary,
  },
  loaderChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    borderRadius: radii.pill,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: neutral.surfaceSunken,
  },
  loaderText: {
    ...typography.caption,
    color: neutral.textSecondary,
  },
  footnote: {
    ...typography.caption,
    color: neutral.textTertiary,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
});

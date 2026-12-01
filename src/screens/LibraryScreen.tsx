import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import Animated, { FadeInRight } from "react-native-reanimated";
import { neutral, spacing, typography } from "../theme/tokens";
import { useApp, usePalette } from "../state/AppProvider";
import { capabilities } from "../services/capabilities";
import { Panel, Overline } from "../components/ui/Panel";
import { StatusBadge } from "../components/ui/StatusBadge";
import { ListRow } from "../components/ui/ListRow";
import { FeatureState } from "../components/FeatureState";

/** Library sub-screen. Content management is planned; nothing is faked. */
export function LibraryScreen() {
  const palette = usePalette();
  const { reduceMotion } = useApp();
  const entering = reduceMotion ? undefined : FadeInRight.duration(280);

  return (
    <Animated.View entering={entering} style={styles.flex}>
      <ScrollView contentContainerStyle={styles.wrap} showsVerticalScrollIndicator={false}>
      <Panel>
        <Overline color={palette.accent}>LIBRARY</Overline>
        <Text style={styles.title}>Mods & resource packs</Text>
        <Text style={styles.subtitle}>
          A dedicated home for everything you add to your worlds.
        </Text>
      </Panel>

      <Panel style={styles.listPanel}>
        <ListRow icon="extension-puzzle" title="Mods" subtitle="Planned with mod loader support" right={<StatusBadge kind="planned" />} disabled />
        <View style={styles.rowDivider} />
        <ListRow icon="image" title="Resource packs" subtitle="Planned for a later milestone" right={<StatusBadge kind="planned" />} disabled />
        <View style={styles.rowDivider} />
        <ListRow icon="sparkles" title="Shader packs" subtitle="Depends on the renderer track" right={<StatusBadge kind="planned" />} disabled />
      </Panel>

      <FeatureState capability={capabilities.library} />
      </ScrollView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  wrap: { paddingBottom: spacing.xxl, gap: spacing.lg },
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
  listPanel: {
    paddingVertical: spacing.sm,
  },
  rowDivider: {
    height: 1,
    backgroundColor: neutral.divider,
    marginHorizontal: spacing.md,
  },
});

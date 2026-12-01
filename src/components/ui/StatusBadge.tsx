import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { neutral, radii, status as statusColors, spacing } from "../../theme/tokens";
import { usePalette } from "../../state/AppProvider";

export type BadgeKind =
  | "sample"
  | "notConnected"
  | "planned"
  | "selected"
  | "info"
  | "success"
  | "warning";

type BadgePalette = {
  fg: string;
  bg: string;
  border: string;
};

type StatusBadgeProps = {
  kind: BadgeKind;
  label?: string;
};

const FALLBACK_LABELS: Record<BadgeKind, string> = {
  sample: "SAMPLE",
  notConnected: "NOT CONNECTED",
  planned: "PLANNED",
  selected: "SELECTED",
  info: "INFO",
  success: "READY",
  warning: "CHECK",
};

/**
 * Semantic status badge. Honesty is part of the identity: sample data and
 * disconnected services are always visibly labelled.
 */
export function StatusBadge({ kind, label }: StatusBadgeProps) {
  const palette = usePalette();

  const colors: Record<BadgeKind, BadgePalette> = {
    sample: {
      fg: palette.warning,
      bg: statusColors.warningBg,
      border: statusColors.warningBorder,
    },
    notConnected: {
      fg: neutral.textSecondary,
      bg: neutral.surfaceSunken,
      border: neutral.border,
    },
    planned: {
      fg: statusColors.info,
      bg: statusColors.infoBg,
      border: statusColors.infoBorder,
    },
    selected: {
      fg: palette.onAccent,
      bg: palette.accent,
      border: palette.accentDeep,
    },
    info: {
      fg: statusColors.info,
      bg: statusColors.infoBg,
      border: statusColors.infoBorder,
    },
    success: {
      fg: statusColors.success,
      bg: statusColors.successBg,
      border: statusColors.successBorder,
    },
    warning: {
      fg: statusColors.warning,
      bg: statusColors.warningBg,
      border: statusColors.warningBorder,
    },
  };

  const c = colors[kind];

  return (
    <View style={[styles.badge, { backgroundColor: c.bg, borderColor: c.border }]}>
      <Text style={[styles.text, { color: c.fg }]} numberOfLines={1}>
        {label ?? FALLBACK_LABELS[kind]}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: "flex-start",
    borderRadius: radii.pill,
    borderWidth: 1,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
  },
  text: {
    fontSize: 9,
    lineHeight: 12,
    fontWeight: "800",
    letterSpacing: 1.1,
  },
});

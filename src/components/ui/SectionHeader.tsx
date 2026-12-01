import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { neutral, spacing, typography } from "../../theme/tokens";

type SectionHeaderProps = {
  title: string;
  action?: React.ReactNode;
  subtitle?: string;
};

/** Tracked-caps section header with an optional right-side action slot. */
export function SectionHeader({ title, action, subtitle }: SectionHeaderProps) {
  return (
    <View style={styles.wrap}>
      <View style={styles.titleWrap}>
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      {action ? <View style={styles.action}>{action}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: spacing.xxxl,
    marginBottom: spacing.lg,
  },
  titleWrap: { flex: 1 },
  title: {
    ...typography.section,
    color: neutral.textPrimary,
  },
  subtitle: {
    ...typography.caption,
    color: neutral.textTertiary,
    marginTop: spacing.xs,
  },
  action: { marginLeft: spacing.md },
});

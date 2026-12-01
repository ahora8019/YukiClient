import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { neutral, radii, spacing, typography } from "../theme/tokens";
import { usePalette } from "../state/AppProvider";

/** Application identity bar: sakura mark, wordmark, preview badge. */
export function TopBar() {
  const palette = usePalette();
  return (
    <View style={styles.topbar}>
      <View style={[styles.brandMark, { backgroundColor: palette.accent }]}>
        <Text style={[styles.brandMarkText, { color: palette.onAccent }]}>桜</Text>
      </View>
      <View style={styles.brandTextWrap}>
        <Text style={styles.brandName}>
          SAKURA<Text style={{ color: palette.accent }}>CLIENT</Text>
        </Text>
        <Text style={styles.brandCaption}>A BETTER WAY TO PLAY</Text>
      </View>
      <View style={[styles.previewBadge, { borderColor: palette.accentBorder, backgroundColor: palette.accentMuted }]}>
        <View style={[styles.statusDot, { backgroundColor: palette.accent }]} />
        <Text style={[styles.previewBadgeText, { color: palette.accent }]}>PREVIEW</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  topbar: {
    minHeight: 64,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xl,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: neutral.bgChrome,
    borderBottomWidth: 1,
    borderBottomColor: neutral.divider,
  },
  brandMark: {
    width: 38,
    height: 38,
    borderRadius: radii.md,
    alignItems: "center",
    justifyContent: "center",
  },
  brandMarkText: { fontSize: 22, fontWeight: "800" },
  brandTextWrap: { marginLeft: spacing.md },
  brandName: {
    ...typography.caption,
    color: neutral.textPrimary,
    fontSize: 15,
    lineHeight: 18,
    letterSpacing: 2.2,
    fontWeight: "800",
  },
  brandCaption: {
    ...typography.micro,
    color: neutral.textTertiary,
    letterSpacing: 1.6,
    marginTop: 2,
  },
  previewBadge: {
    marginLeft: "auto",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderWidth: 1,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
  },
  statusDot: { width: 5, height: 5, borderRadius: 3 },
  previewBadgeText: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.2,
  },
});

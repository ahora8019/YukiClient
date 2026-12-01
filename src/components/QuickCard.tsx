import React from "react";
import { StyleSheet, Text, TouchableOpacity } from "react-native";
import { colors } from "../theme/tokens";

type QuickCardProps = {
  icon: string;
  title: string;
  detail: string;
  onPress: () => void;
};

/** Home-screen shortcut card that navigates to a launcher section. */
export function QuickCard({ icon, title, detail, onPress }: QuickCardProps) {
  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityLabel={`Open ${title}`}
      accessibilityHint={detail}
      style={styles.quickCard}
      onPress={onPress}
    >
      <Text style={styles.quickIcon}>{icon}</Text>
      <Text style={styles.quickTitle}>{title}</Text>
      <Text style={styles.quickDetail}>{detail}</Text>
      <Text style={styles.cardArrow}>↗</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  quickCard: {
    width: "48.2%", minHeight: 132, padding: 15, marginBottom: 11,
    borderRadius: 17, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
  },
  quickIcon: { color: "#F3A6C8", fontSize: 20, marginBottom: 12 },
  quickTitle: { color: "#F5F2F7", fontSize: 13, fontWeight: "800" },
  quickDetail: { color: "#858D9D", fontSize: 10, marginTop: 5 },
  cardArrow: { color: "#777F90", position: "absolute", right: 14, top: 13, fontSize: 14 },
});

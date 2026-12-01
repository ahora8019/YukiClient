import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { colors } from "../theme/tokens";

/** Application identity bar: brand mark, product name, and preview badge. */
export function TopBar() {
  return (
    <View style={styles.topbar}>
      <View style={styles.brandMark}>
        <Text style={styles.brandMarkText}>桜</Text>
      </View>
      <View style={styles.brandTextWrap}>
        <Text style={styles.brandName}>
          SAKURA<Text style={styles.brandAccent}>CRAFT</Text>
        </Text>
        <Text style={styles.brandCaption}>A BETTER WAY TO PLAY</Text>
      </View>
      <View style={styles.previewBadge}>
        <Text style={styles.previewBadgeText}>PREVIEW</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  topbar: {
    minHeight: 72, paddingVertical: 8, paddingHorizontal: 20, flexDirection: "row",
    alignItems: "center", borderBottomWidth: 1, borderBottomColor: "#1C2230",
  },
  brandMark: {
    width: 39, height: 39, borderRadius: 13, backgroundColor: "#F3A6C8",
    alignItems: "center", justifyContent: "center",
  },
  brandMarkText: { color: "#17111A", fontSize: 23, fontWeight: "800" },
  brandTextWrap: { marginLeft: 11 },
  brandName: { color: "#F5F2F7", fontSize: 15, letterSpacing: 2.1, fontWeight: "800" },
  brandAccent: { color: colors.accent },
  brandCaption: { color: "#7D8495", fontSize: 10, letterSpacing: 1.65, marginTop: 3 },
  previewBadge: {
    marginLeft: "auto", borderWidth: 1, borderColor: "#604257",
    backgroundColor: "#241824", borderRadius: 20, paddingHorizontal: 10, paddingVertical: 6,
  },
  previewBadgeText: { color: "#F3A6C8", fontSize: 11, fontWeight: "800", letterSpacing: 1 },
});

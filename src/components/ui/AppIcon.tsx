import React from "react";
import { Ionicons } from "@expo/vector-icons";

export type IconName = keyof typeof Ionicons.glyphMap;

type AppIconProps = {
  name: IconName;
  size?: number;
  color?: string;
};

/** Thin typed wrapper over Ionicons keeps icon names checked at compile time. */
export function AppIcon({ name, size = 18, color = "#F2F0F5" }: AppIconProps) {
  return <Ionicons name={name} size={size} color={color} />;
}

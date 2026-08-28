import React from "react";
import { View, Text, StyleSheet, Platform } from "react-native";
import { Ionicons } from "@expo/vector-icons";

interface TabBarIconProps {
  focused: boolean;
  iconName: keyof typeof Ionicons.glyphMap;
  iconNameFocused: keyof typeof Ionicons.glyphMap;
  label: string;
  hasIndicator?: boolean;
  badgeCount?: number;
}

export function TabBarIcon({
  focused,
  iconName,
  iconNameFocused,
  label,
  hasIndicator = false,
  badgeCount,
}: TabBarIconProps) {
  return (
    <View style={styles.container}>
      {/* Top Active Indicator Line */}
      <View style={[styles.topIndicator, focused && styles.topIndicatorActive]} />

      {/* Icon Capsule */}
      <View style={[styles.iconWrap, focused && styles.iconWrapFocused]}>
        <Ionicons
          name={focused ? iconNameFocused : iconName}
          size={focused ? 22 : 21}
          color={focused ? "#059669" : "#64748B"}
        />

        {/* Unread / Notification Indicator Dot */}
        {hasIndicator && (
          <View style={styles.dot} />
        )}

        {/* Optional Numeric Badge */}
        {!!badgeCount && badgeCount > 0 && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{badgeCount > 9 ? "9+" : badgeCount}</Text>
          </View>
        )}
      </View>

      {/* Label */}
      <Text
        style={[
          styles.label,
          focused ? styles.labelFocused : styles.labelInactive,
        ]}
        numberOfLines={1}
      >
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    width: 64,
    height: "100%",
    paddingTop: 2,
    position: "relative",
  },
  topIndicator: {
    position: "absolute",
    top: 0,
    width: 20,
    height: 3,
    borderRadius: 2,
    backgroundColor: "transparent",
  },
  topIndicatorActive: {
    backgroundColor: "#10B981",
  },
  iconWrap: {
    width: 36,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 2,
  },
  iconWrapFocused: {
    backgroundColor: "#ECFDF5",
  },
  dot: {
    position: "absolute",
    top: 2,
    right: 8,
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: "#EF4444",
    borderWidth: 1.5,
    borderColor: "#FFFFFF",
  },
  badge: {
    position: "absolute",
    top: -2,
    right: 4,
    backgroundColor: "#EF4444",
    borderRadius: 7,
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderWidth: 1.5,
    borderColor: "#FFFFFF",
  },
  badgeText: {
    fontSize: 8.5,
    fontWeight: "900",
    color: "#FFFFFF",
  },
  label: {
    fontSize: 10.5,
    textAlign: "center",
    letterSpacing: 0.1,
  },
  labelInactive: {
    color: "#64748B",
    fontWeight: "600",
  },
  labelFocused: {
    color: "#059669",
    fontWeight: "800",
  },
});

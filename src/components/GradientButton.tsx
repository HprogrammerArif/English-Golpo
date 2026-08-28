import React from "react";
import {
  TouchableOpacity,
  Text,
  ActivityIndicator,
  View,
  StyleSheet,
  ViewStyle,
  TextStyle,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";

interface GradientButtonProps {
  title: string;
  onPress: () => void;
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  disabled?: boolean;
  variant?: "primary" | "secondary" | "outline" | "ghost";
  style?: ViewStyle;
  textStyle?: TextStyle;
  colors?: readonly [string, string, ...string[]];
}

export function GradientButton({
  title,
  onPress,
  isLoading = false,
  leftIcon,
  rightIcon,
  disabled = false,
  variant = "primary",
  style,
  textStyle,
  colors,
}: GradientButtonProps) {
  const isDisabled = isLoading || disabled;

  const defaultPrimaryColors = ["#10B981", "#059669"] as const;
  const defaultSecondaryColors = ["#F59E0B", "#D97706"] as const;

  const gradientColors =
    colors ?? (variant === "secondary" ? defaultSecondaryColors : defaultPrimaryColors);

  if (variant === "outline" || variant === "ghost") {
    return (
      <TouchableOpacity
        onPress={onPress}
        disabled={isDisabled}
        activeOpacity={0.8}
        style={[
          styles.btnBase,
          variant === "outline" ? styles.outline : styles.ghost,
          isDisabled && styles.disabled,
          style,
        ]}
      >
        {leftIcon && !isLoading && <View style={styles.leftIconWrap}>{leftIcon}</View>}
        {isLoading ? (
          <ActivityIndicator size="small" color="#10B981" />
        ) : (
          <Text style={[styles.text, styles.textOutline, textStyle]}>{title}</Text>
        )}
        {rightIcon && !isLoading && <View style={styles.rightIconWrap}>{rightIcon}</View>}
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={isDisabled}
      activeOpacity={0.88}
      style={[styles.btnWrapper, isDisabled && styles.disabled, style]}
    >
      <LinearGradient
        colors={gradientColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0.9 }}
        style={styles.gradientContainer}
      >
        {leftIcon && !isLoading && <View style={styles.leftIconWrap}>{leftIcon}</View>}
        {isLoading ? (
          <ActivityIndicator size="small" color="#FFFFFF" />
        ) : (
          <Text style={[styles.text, textStyle]}>{title}</Text>
        )}
        {rightIcon && !isLoading && <View style={styles.rightIconWrap}>{rightIcon}</View>}
      </LinearGradient>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  btnWrapper: {
    width: "100%",
    borderRadius: 16,
    overflow: "hidden",
    shadowColor: "#059669",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.28,
    shadowRadius: 10,
    elevation: 5,
  },
  gradientContainer: {
    height: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
  },
  btnBase: {
    width: "100%",
    height: 48,
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
  },
  outline: {
    backgroundColor: "transparent",
    borderWidth: 1.5,
    borderColor: "#10B981",
  },
  ghost: {
    backgroundColor: "transparent",
  },
  disabled: {
    opacity: 0.55,
    shadowOpacity: 0,
    elevation: 0,
  },
  leftIconWrap: {
    marginRight: 8,
  },
  rightIconWrap: {
    marginLeft: 8,
  },
  text: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 16,
    letterSpacing: 0.2,
  },
  textOutline: {
    color: "#10B981",
  },
});

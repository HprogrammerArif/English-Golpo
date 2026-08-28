import React, { useState, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Pressable,
  StyleSheet,
  ViewStyle,
  TextStyle,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

interface CustomInputProps {
  label?: string;
  placeholder?: string;
  value?: string;
  onChangeText?: (text: string) => void;
  secureTextEntry?: boolean;
  keyboardType?: "default" | "email-address" | "numeric" | "phone-pad";
  showEye?: boolean;
  leftIcon?: keyof typeof Ionicons.glyphMap;
  rightElement?: React.ReactNode;
  autoCapitalize?: "none" | "sentences" | "words" | "characters";
  autoCorrect?: boolean;
  editable?: boolean;
  onFocus?: () => void;
  onBlur?: () => void;
  error?: string;
  style?: ViewStyle;
  inputStyle?: TextStyle;
  required?: boolean;
  textContentType?: any;
  autoComplete?: any;
}

export default function CustomInput({
  label,
  placeholder = "Enter text",
  value = "",
  onChangeText,
  secureTextEntry = false,
  keyboardType = "default",
  showEye = false,
  leftIcon,
  rightElement,
  onFocus: externalOnFocus,
  onBlur: externalOnBlur,
  autoCapitalize = "none",
  autoCorrect = false,
  editable = true,
  textContentType,
  autoComplete,
  error,
  style,
  inputStyle,
  required = false,
}: CustomInputProps) {
  const [isFocused, setIsFocused] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const inputRef = useRef<TextInput>(null);

  const isActuallySecure = secureTextEntry && !passwordVisible;

  return (
    <View style={[styles.wrapper, style]}>
      {label ? (
        <View style={styles.labelRow}>
          <Text style={styles.label}>
            {label}
            {required && <Text style={styles.requiredStar}> *</Text>}
          </Text>
        </View>
      ) : null}

      <Pressable
        onPress={() => inputRef.current?.focus()}
        style={[
          styles.inputContainer,
          isFocused && styles.inputContainerFocused,
          !editable && styles.inputContainerDisabled,
          !!error && styles.inputContainerError,
        ]}
      >
        {leftIcon && (
          <View style={styles.leftIconWrapper}>
            <Ionicons
              name={leftIcon}
              size={17}
              color={isFocused ? "#059669" : "#9CA3AF"}
            />
          </View>
        )}

        <TextInput
          ref={inputRef}
          style={[styles.input, inputStyle]}
          placeholder={placeholder}
          placeholderTextColor="#9CA3AF"
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={isActuallySecure}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          autoCorrect={autoCorrect}
          editable={editable}
          textContentType={textContentType}
          autoComplete={autoComplete}
          underlineColorAndroid="transparent"
          onFocus={() => {
            setIsFocused(true);
            externalOnFocus?.();
          }}
          onBlur={() => {
            setIsFocused(false);
            externalOnBlur?.();
          }}
        />

        {showEye && (
          <TouchableOpacity
            style={styles.rightActionBtn}
            onPress={() => setPasswordVisible((prev) => !prev)}
            activeOpacity={0.7}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons
              name={passwordVisible ? "eye-off-outline" : "eye-outline"}
              size={18}
              color={isFocused ? "#059669" : "#9CA3AF"}
            />
          </TouchableOpacity>
        )}

        {rightElement && !showEye && (
          <View style={styles.rightActionBtn}>{rightElement}</View>
        )}
      </Pressable>

      {!!error && (
        <View style={styles.errorRow}>
          <Ionicons name="alert-circle" size={13} color="#EF4444" />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: "100%",
    marginBottom: 10,
  },
  labelRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
  label: {
    fontSize: 12.5,
    fontWeight: "700",
    color: "#374151",
    letterSpacing: 0.1,
  },
  requiredStar: {
    color: "#EF4444",
    fontWeight: "700",
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    height: 46,
    borderWidth: 1.5,
    borderColor: "#E5E7EB",
    borderRadius: 12,
    backgroundColor: "#F9FAFB",
    paddingHorizontal: 12,
  },
  inputContainerFocused: {
    borderColor: "#10B981",
    backgroundColor: "#FFFFFF",
    shadowColor: "#059669",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  inputContainerDisabled: {
    backgroundColor: "#F3F4F6",
    borderColor: "#E5E7EB",
  },
  inputContainerError: {
    borderColor: "#EF4444",
    backgroundColor: "#FEF2F2",
  },
  leftIconWrapper: {
    marginRight: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  input: {
    flex: 1,
    height: "100%",
    fontSize: 14.5,
    color: "#111827",
    fontWeight: "500",
    paddingVertical: Platform.OS === "android" ? 0 : 4,
    paddingHorizontal: 0,
  },
  rightActionBtn: {
    padding: 4,
    alignItems: "center",
    justifyContent: "center",
  },
  errorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 3,
  },
  errorText: {
    fontSize: 11,
    color: "#EF4444",
    fontWeight: "500",
  },
});

import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import CustomInput from "@/components/CustomInput";
import { GradientButton } from "@/components/GradientButton";
import { useAppDispatch } from "@/redux/hooks";
import { useRegisterPhoneMutation } from "@/redux/api/authApi";
import { setCredentials } from "@/redux/features/auth/authSlice";
import Toast from "react-native-toast-message";

const PATH_NAMES: Record<string, { label: string; icon: keyof typeof Ionicons.glyphMap }> = {
  KIDS: { label: "Kids English (4-10)", icon: "happy" },
  TEEN: { label: "Teens & School (11-17)", icon: "school" },
  SPOKEN: { label: "Spoken Fluency", icon: "chatbubbles" },
  IELTS: { label: "IELTS & Career", icon: "trophy" },
};

export default function RegisterScreen() {
  const { path } = useLocalSearchParams();

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const dispatch = useAppDispatch();
  const [registerPhone] = useRegisterPhoneMutation();

  const currentPathKey = ((path as string) || "KIDS").toUpperCase();
  const pathInfo = PATH_NAMES[currentPathKey] || PATH_NAMES.KIDS;

  const handleRegister = async () => {
    if (!fullName.trim()) {
      return Alert.alert("Name Required", "Please enter your name to continue.");
    }
    if (!phone.trim() || phone.trim().length < 9) {
      return Alert.alert("Mobile Required", "Please enter a valid mobile number.");
    }

    setIsLoading(true);
    try {
      let formattedPhone = phone.trim();
      if (!formattedPhone.startsWith("+")) {
        if (formattedPhone.startsWith("0")) {
          formattedPhone = "+88" + formattedPhone;
        } else {
          formattedPhone = "+880" + formattedPhone;
        }
      }

      const response = await registerPhone({
        name: fullName.trim(),
        phone: formattedPhone,
        learningPath: currentPathKey,
      }).unwrap();

      dispatch(
        setCredentials({
          user: response.user,
          token: response.token,
          refreshToken: response.refreshToken,
        })
      );

      Toast.show({
        type: "success",
        text1: `Welcome, ${response.user.name}! 🎉`,
        text2: "Your English learning journey starts now.",
      });

      router.replace("/(app)/(tabs)");
    } catch (err: any) {
      Alert.alert(
        "Notice",
        err?.data?.message ?? "This mobile number might already exist. Try signing in instead."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      {/* Top Header */}
      <View style={styles.topHeader}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => (router.canGoBack() ? router.back() : router.replace("/(auth)/welcome"))}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={20} color="#374151" />
        </TouchableOpacity>

        <View style={styles.brandBadge}>
          <LinearGradient
            colors={["#ECFDF5", "#D1FAE5"]}
            style={styles.brandBadgeGradient}
          >
            <Ionicons name="sparkles" size={13} color="#059669" />
            <Text style={styles.brandBadgeText}>English Golpo</Text>
          </LinearGradient>
        </View>

        <View style={styles.emptyRight} />
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContainer}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Segment Tabs */}
          <View style={styles.tabSwitcher}>
            <TouchableOpacity
              style={styles.tabBtn}
              onPress={() => router.replace("/(auth)/login")}
              activeOpacity={0.8}
            >
              <Text style={styles.tabBtnText}>Sign In</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.tabBtn, styles.tabBtnActive]} activeOpacity={0.9}>
              <Text style={[styles.tabBtnText, styles.tabBtnTextActive]}>Create Account</Text>
            </TouchableOpacity>
          </View>

          {/* Heading */}
          <View style={styles.headingSection}>
            <Text style={styles.heading}>Quick Sign Up 🚀</Text>
            <Text style={styles.subHeading}>
              নাম ও মোবাইল নম্বর দিয়ে ১ সেকেন্ডে শুরু করুন
            </Text>
          </View>

          {/* Minimal Path Chip */}
          <View style={styles.pathChip}>
            <View style={styles.pathChipLeft}>
              <Ionicons name={pathInfo.icon} size={15} color="#059669" />
              <Text style={styles.pathChipText}>Track: {pathInfo.label}</Text>
            </View>
            <TouchableOpacity
              onPress={() => router.replace("/(auth)/welcome")}
              activeOpacity={0.7}
            >
              <Text style={styles.pathChipChange}>Change</Text>
            </TouchableOpacity>
          </View>

          {/* Minimal Form Card (Only 2 essential fields) */}
          <View style={styles.formCard}>
            <CustomInput
              label="Student / Your Name"
              placeholder="e.g. Rafi Ahmed"
              value={fullName}
              onChangeText={setFullName}
              autoCapitalize="words"
              textContentType="name"
              leftIcon="person-outline"
              required
            />

            <CustomInput
              label="Mobile Number"
              placeholder="01712345678"
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
              textContentType="telephoneNumber"
              leftIcon="call-outline"
              required
            />

            <View style={styles.btnWrap}>
              <GradientButton
                title="Start Learning Free"
                onPress={handleRegister}
                isLoading={isLoading}
                rightIcon={<Ionicons name="sparkles" size={18} color="#FFFFFF" />}
              />
            </View>

            <Text style={styles.termsNote}>
              By continuing, you accept our Terms of Service & Privacy Policy.
            </Text>
          </View>

          {/* Footer Link */}
          <View style={styles.footerRow}>
            <Text style={styles.footerText}>Already have an account? </Text>
            <TouchableOpacity onPress={() => router.replace("/(auth)/login")}>
              <Text style={styles.footerLink}>Sign In</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#FAFAFA",
  },
  flex: {
    flex: 1,
  },
  topHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: Platform.OS === "android" ? 10 : 6,
    paddingBottom: 8,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    justifyContent: "center",
  },
  brandBadge: {
    borderRadius: 16,
    overflow: "hidden",
  },
  brandBadgeGradient: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 5,
    borderWidth: 1,
    borderColor: "#A7F3D0",
  },
  brandBadgeText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#065F46",
  },
  emptyRight: {
    width: 38,
  },
  scrollContainer: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 32,
  },
  tabSwitcher: {
    flexDirection: "row",
    backgroundColor: "#E5E7EB",
    borderRadius: 14,
    padding: 4,
    marginBottom: 20,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  tabBtnActive: {
    backgroundColor: "#FFFFFF",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  tabBtnText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#6B7280",
  },
  tabBtnTextActive: {
    color: "#111827",
    fontWeight: "700",
  },
  headingSection: {
    marginBottom: 14,
  },
  heading: {
    fontSize: 25,
    fontWeight: "800",
    color: "#111827",
    letterSpacing: -0.4,
    marginBottom: 4,
  },
  subHeading: {
    fontSize: 13.5,
    color: "#4B5563",
    lineHeight: 20,
  },
  pathChip: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#ECFDF5",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#A7F3D0",
  },
  pathChipLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  pathChipText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#065F46",
  },
  pathChipChange: {
    fontSize: 11.5,
    fontWeight: "700",
    color: "#059669",
    textDecorationLine: "underline",
  },
  formCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
    marginBottom: 20,
  },
  btnWrap: {
    marginTop: 6,
    marginBottom: 12,
  },
  termsNote: {
    fontSize: 11,
    color: "#9CA3AF",
    textAlign: "center",
    lineHeight: 16,
  },
  footerRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 6,
  },
  footerText: {
    fontSize: 13.5,
    color: "#6B7280",
  },
  footerLink: {
    fontSize: 13.5,
    fontWeight: "700",
    color: "#059669",
  },
});

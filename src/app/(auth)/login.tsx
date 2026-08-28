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
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import CustomInput from "@/components/CustomInput";
import { GradientButton } from "@/components/GradientButton";
import { useAppDispatch } from "@/redux/hooks";
import { useLoginPhoneMutation, useVerifyOtpMutation } from "@/redux/api/authApi";
import { setCredentials } from "@/redux/features/auth/authSlice";
import Toast from "react-native-toast-message";

export default function LoginScreen() {
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const dispatch = useAppDispatch();
  const [loginPhone] = useLoginPhoneMutation();
  const [verifyOtp] = useVerifyOtpMutation();

  const handleRequestOtp = async () => {
    if (!phone || phone.length < 9) {
      return Alert.alert("Error", "Please enter a valid phone number.");
    }

    setIsLoading(true);
    try {
      // Ensure phone contains country code if not present, e.g. Bangladesh code +880
      let formattedPhone = phone.trim();
      if (!formattedPhone.startsWith("+")) {
        if (formattedPhone.startsWith("0")) {
          formattedPhone = "+88" + formattedPhone;
        } else {
          formattedPhone = "+880" + formattedPhone;
        }
      }

      await loginPhone({ phone: formattedPhone }).unwrap();
      setPhone(formattedPhone);
      setOtpSent(true);
      Toast.show({
        type: "info",
        text1: "Verification Code Sent 💬",
        text2: "Use demo code '1234' to verify instantly.",
      });
    } catch (err: any) {
      Alert.alert("Error", err?.data?.message ?? "Failed to send OTP code.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!code || code.length < 4) {
      return Alert.alert("Error", "Please enter the verification code.");
    }

    setIsLoading(true);
    try {
      const response = await verifyOtp({ phone, code: code.trim() }).unwrap();
      dispatch(
        setCredentials({
          user: response.user,
          token: response.token,
          refreshToken: response.refreshToken,
        })
      );

      Toast.show({
        type: "success",
        text1: `Welcome back, ${response.user.name || "Learner"}! 🎉`,
        text2: "Let's continue learning today.",
      });

      router.replace("/(app)/(tabs)");
    } catch (err: any) {
      Alert.alert("Error", err?.data?.message ?? "Invalid or expired verification code.");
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
          {/* Auth Segment Tabs */}
          <View style={styles.tabSwitcher}>
            <TouchableOpacity style={[styles.tabBtn, styles.tabBtnActive]} activeOpacity={0.9}>
              <Text style={[styles.tabBtnText, styles.tabBtnTextActive]}>Sign In</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.tabBtn}
              onPress={() => router.replace("/(auth)/register")}
              activeOpacity={0.8}
            >
              <Text style={styles.tabBtnText}>Create Account</Text>
            </TouchableOpacity>
          </View>

          {/* Heading */}
          <View style={styles.headingSection}>
            <Text style={styles.heading}>Welcome Back! 👋</Text>
            <Text style={styles.subHeading}>
              লগইন করে আপনার পড়া ও প্র্যাকটিস চালিয়ে যান
            </Text>
          </View>

          {/* Form Card */}
          <View style={styles.formCard}>
            {!otpSent ? (
              <>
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

                <GradientButton
                  title="Send Verification Code"
                  onPress={handleRequestOtp}
                  isLoading={isLoading}
                  rightIcon={<Ionicons name="arrow-forward" size={18} color="#FFFFFF" />}
                />
              </>
            ) : (
              <>
                {/* OTP Info Card */}
                <View style={styles.otpNoticeBox}>
                  <View style={styles.otpNoticeHeader}>
                    <View style={styles.otpIconCircle}>
                      <Ionicons name="chatbox-ellipses" size={18} color="#059669" />
                    </View>
                    <View style={styles.otpNoticeTextWrap}>
                      <Text style={styles.otpNoticeTitle}>Code sent to {phone}</Text>
                      <Text style={styles.otpNoticeSub}>Enter the 4-digit code below</Text>
                    </View>
                    <TouchableOpacity
                      onPress={() => setOtpSent(false)}
                      style={styles.changePhoneBtn}
                    >
                      <Text style={styles.changePhoneText}>Edit</Text>
                    </TouchableOpacity>
                  </View>

                  {/* Dev Sandbox Helper Pill */}
                  <View style={styles.demoCodePill}>
                    <Ionicons name="bulb-outline" size={13} color="#D97706" />
                    <Text style={styles.demoCodeText}>
                      Demo Code: <Text style={styles.demoCodeBold}>1234</Text>
                    </Text>
                  </View>
                </View>

                <CustomInput
                  label="Verification Code (OTP)"
                  placeholder="1234"
                  value={code}
                  onChangeText={setCode}
                  keyboardType="numeric"
                  textContentType="oneTimeCode"
                  leftIcon="key-outline"
                  required
                />

                <GradientButton
                  title="Verify & Sign In"
                  onPress={handleVerifyOtp}
                  isLoading={isLoading}
                  rightIcon={<Ionicons name="checkmark-circle" size={18} color="#FFFFFF" />}
                />

                <TouchableOpacity
                  onPress={() => {
                    setCode("1234");
                  }}
                  style={styles.quickFillBtn}
                  activeOpacity={0.7}
                >
                  <Text style={styles.quickFillText}>⚡ Quick fill demo code (1234)</Text>
                </TouchableOpacity>
              </>
            )}
          </View>

          {/* Trust Banner */}
          <View style={styles.trustBanner}>
            <Ionicons name="shield-checkmark" size={16} color="#059669" />
            <Text style={styles.trustBannerText}>
              100% Kid-Safe & Secure • Passwordless OTP Login
            </Text>
          </View>

          {/* Footer Link */}
          <View style={styles.footerRow}>
            <Text style={styles.footerText}>New to English Golpo? </Text>
            <TouchableOpacity onPress={() => router.replace("/(auth)/register")}>
              <Text style={styles.footerLink}>Create Free Account</Text>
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
    marginBottom: 20,
  },
  heading: {
    fontSize: 26,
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
    gap: 4,
  },
  otpNoticeBox: {
    backgroundColor: "#ECFDF5",
    borderRadius: 14,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#A7F3D0",
  },
  otpNoticeHeader: {
    flexDirection: "row",
    alignItems: "center",
  },
  otpIconCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#D1FAE5",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  otpNoticeTextWrap: {
    flex: 1,
  },
  otpNoticeTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: "#065F46",
  },
  otpNoticeSub: {
    fontSize: 11,
    color: "#047857",
    marginTop: 1,
  },
  changePhoneBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    backgroundColor: "#FFFFFF",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#A7F3D0",
  },
  changePhoneText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#059669",
  },
  demoCodePill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FEF3C7",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    marginTop: 8,
    gap: 5,
  },
  demoCodeText: {
    fontSize: 11.5,
    color: "#92400E",
    fontWeight: "500",
  },
  demoCodeBold: {
    fontWeight: "800",
    color: "#78350F",
  },
  quickFillBtn: {
    alignItems: "center",
    paddingVertical: 8,
    marginTop: 4,
  },
  quickFillText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#059669",
  },
  trustBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F0FDF4",
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#DCFCE7",
    gap: 6,
    marginBottom: 18,
  },
  trustBannerText: {
    fontSize: 11.5,
    fontWeight: "600",
    color: "#065F46",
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

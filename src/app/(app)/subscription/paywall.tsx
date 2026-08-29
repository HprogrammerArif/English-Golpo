import React, { useState } from "react";
import { View, Text, TouchableOpacity, ActivityIndicator, StyleSheet, ScrollView, Modal, TextInput } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useCreateBkashPaymentMutation, useVerifyPersonalBkashPaymentMutation } from "@/redux/api/paymentApi";
import { LocalPaymentBridge } from "@/components/payment/LocalPaymentBridge";
import { Ionicons } from "@expo/vector-icons";
import Toast from "react-native-toast-message";
import { useTranslation } from "react-i18next";

export default function PaywallScreen() {
  const { storyId } = useLocalSearchParams<{ storyId?: string }>();
  const router = useRouter();
  const { t } = useTranslation();

  const PLANS = [
    {
      id: "monthly",
      name: t("paywall.planMonthly"),
      price: "79 BDT",
      period: "/ month",
      description: t("paywall.planMonthlyDesc"),
      badge: null as string | null,
      color: "border-gray-100",
    },
    {
      id: "family",
      name: t("paywall.planFamily"),
      price: "249 BDT",
      period: "/ month",
      description: t("paywall.planFamilyDesc"),
      badge: t("paywall.badgeMostPopular"),
      color: "border-emerald-500 bg-emerald-50/20",
    },
    {
      id: "yearly",
      name: t("paywall.planYearly"),
      price: "599 BDT",
      period: "/ year",
      description: t("paywall.planYearlyDesc"),
      badge: t("paywall.badgeBestSavings"),
      color: "border-purple-500 bg-purple-50/10",
    },
  ];

  const [createBkashPayment, { isLoading: isCreatingPayment }] = useCreateBkashPaymentMutation();
  const [verifyPersonalBkash, { isLoading: isVerifyingPersonal }] = useVerifyPersonalBkashPaymentMutation();
  const [selectedPlanId, setSelectedPlanId] = useState("family");
  const [checkoutUrl, setCheckoutUrl] = useState<string | null>(null);
  
  const [paymentMethod, setPaymentMethod] = useState<"AUTO" | "MANUAL">("AUTO");
  const [trxId, setTrxId] = useState("");

  const handlePurchase = async () => {
    try {
      const response = await createBkashPayment({
        planId: selectedPlanId,
        storyId: storyId,
      }).unwrap();
      
      if (response?.bkashURL) {
        setCheckoutUrl(response.bkashURL);
      } else {
        Toast.show({
          type: "error",
          text1: "Error generating checkout URL.",
        });
      }
    } catch (err: any) {
      console.error("Payment initiation failed:", err);
      Toast.show({
        type: "error",
        text1: "Payment Failed",
        text2: err?.data?.message || "Could not connect to bKash gateway.",
      });
    }
  };

  const handleVerifyPersonal = async () => {
    if (!trxId.trim()) {
      Toast.show({
        type: "error",
        text1: "Please enter Transaction ID!",
      });
      return;
    }

    try {
      const res = await verifyPersonalBkash({
        planId: selectedPlanId,
        transactionId: trxId.trim(),
      }).unwrap();

      Toast.show({
        type: "success",
        text1: "Payment Verified! 🎉",
        text2: res.message,
      });
      router.replace("/(app)/(tabs)");
    } catch (err: any) {
      console.error("Personal payment verification failed:", err);
      Toast.show({
        type: "error",
        text1: "Verification Failed",
        text2: err?.data?.message || "Invalid Transaction ID. Please check and try again.",
      });
    }
  };

  const handlePaymentSuccess = (transactionId: string) => {
    setCheckoutUrl(null);
    Toast.show({
      type: "success",
      text1: "Payment Successful! 🎉",
      text2: `Transaction: ${transactionId}. Premium activated.`,
    });
    router.replace("/(app)/(tabs)");
  };

  const handlePaymentFailure = (errorMessage: string) => {
    setCheckoutUrl(null);
    Toast.show({
      type: "error",
      text1: "Payment Incomplete",
      text2: errorMessage,
    });
  };

  if (checkoutUrl) {
    return (
      <View style={styles.absoluteContainer}>
        {/* WebView payment header */}
        <SafeAreaView className="flex-row items-center px-4 py-3 bg-white border-b border-gray-100">
          <TouchableOpacity onPress={() => setCheckoutUrl(null)} className="p-2 mr-3">
            <Ionicons name="arrow-back" size={24} color="#374151" />
          </TouchableOpacity>
          <Text className="text-lg font-black text-gray-800">bKash Checkout</Text>
        </SafeAreaView>
        <LocalPaymentBridge
          checkoutUrl={checkoutUrl}
          onSuccess={handlePaymentSuccess}
          onFailure={handlePaymentFailure}
        />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header bar */}
      <View className="px-6 py-4 flex-row justify-between items-center bg-white border-b border-gray-100 shadow-sm">
        <TouchableOpacity onPress={() => router.canGoBack() ? router.back() : router.replace("/(app)/(tabs)")} className="p-1">
          <Ionicons name="close" size={24} color="#374151" />
        </TouchableOpacity>
        <Text className="text-lg font-black text-gray-800">{t("paywall.title")}</Text>
        <View className="w-8" />
      </View>

      <ScrollView contentContainerStyle={{ flexGrow: 1 }} className="px-6 py-6" showsVerticalScrollIndicator={false}>
        {/* Pitch section */}
        <View className="items-center mb-8">
          <Text className="text-4xl mb-3">👑</Text>
          <Text className="text-2xl font-black text-gray-800 text-center">{t("paywall.heading")}</Text>
          <Text className="text-sm font-semibold text-gray-400 text-center mt-2 px-4">
            {t("paywall.subheading")}
          </Text>
        </View>

        {/* Benefits list */}
        <View className="bg-emerald-50 border border-emerald-100 p-5 rounded-3xl mb-8 space-y-3.5">
          <View className="flex-row items-center space-x-3">
            <Ionicons name="checkmark-circle" size={20} color="#10B981" />
            <Text className="text-sm font-bold text-gray-700 flex-1">{t("paywall.benefitStories")}</Text>
          </View>
          <View className="flex-row items-center space-x-3">
            <Ionicons name="checkmark-circle" size={20} color="#10B981" />
            <Text className="text-sm font-bold text-gray-700 flex-1">{t("paywall.benefitAdFree")}</Text>
          </View>
          <View className="flex-row items-center space-x-3">
            <Ionicons name="checkmark-circle" size={20} color="#10B981" />
            <Text className="text-sm font-bold text-gray-700 flex-1">{t("paywall.benefitLeaderboard")}</Text>
          </View>
        </View>

        {/* Plans selector */}
        <Text className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3.5 ml-2">
          {t("paywall.selectPlan")}
        </Text>

        <View className="space-y-4 mb-8">
          {PLANS.map((plan) => {
            const isSelected = selectedPlanId === plan.id;
            return (
              <TouchableOpacity
                key={plan.id}
                onPress={() => setSelectedPlanId(plan.id)}
                activeOpacity={0.8}
                className={`border-2 p-5 rounded-3xl flex-row justify-between items-center relative ${plan.color} ${
                  isSelected ? "border-emerald-500 bg-emerald-500/5 shadow-sm" : "border-gray-100 bg-white"
                }`}
              >
                {plan.badge && (
                  <View className="absolute -top-3 left-6 bg-emerald-500 px-2.5 py-0.5 rounded-full shadow-sm">
                    <Text className="text-white text-[9px] font-black uppercase tracking-wider">{plan.badge}</Text>
                  </View>
                )}
                
                <View className="flex-1 pr-4">
                  <Text className="text-[17px] font-black text-gray-800">{plan.name}</Text>
                  <Text className="text-xs font-semibold text-gray-400 mt-1">{plan.description}</Text>
                </View>

                <View className="items-end">
                  <Text className="text-lg font-black text-gray-800">{plan.price}</Text>
                  <Text className="text-[10px] font-bold text-gray-400 mt-0.5 uppercase tracking-wider">
                    {plan.period}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Payment Type Selector */}
        <Text className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 ml-2">
          {t("paywall.selectPaymentMethod")}
        </Text>
        <View className="flex-row bg-gray-100 p-1.5 rounded-2xl mb-6 gap-x-2">
          <TouchableOpacity
            onPress={() => setPaymentMethod("AUTO")}
            className={`flex-1 py-3 rounded-xl items-center justify-center ${paymentMethod === "AUTO" ? "bg-white shadow-sm" : "bg-transparent"}`}
          >
            <Text className={`text-xs font-black ${paymentMethod === "AUTO" ? "text-emerald-600" : "text-gray-500"}`}>{t("paywall.bkashCheckout")}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setPaymentMethod("MANUAL")}
            className={`flex-1 py-3 rounded-xl items-center justify-center ${paymentMethod === "MANUAL" ? "bg-white shadow-sm" : "bg-transparent"}`}
          >
            <Text className={`text-xs font-black ${paymentMethod === "MANUAL" ? "text-emerald-600" : "text-gray-500"}`}>{t("paywall.personalBkash")}</Text>
          </TouchableOpacity>
        </View>

        {/* Manual Payment Section instructions */}
        {paymentMethod === "MANUAL" && (
          <View className="bg-slate-50 border border-slate-100 p-5 rounded-3xl mb-8">
            <Text className="text-sm font-extrabold text-slate-800 mb-3">{t("paywall.manualInstructionsTitle")}</Text>

            <View className="space-y-2.5 mb-5">
              <Text className="text-xs text-slate-600 leading-normal font-semibold">
                {t("paywall.manualStep1")}
              </Text>
              <View className="bg-white border border-slate-200 p-3 rounded-2xl flex-row justify-between items-center">
                <Text className="text-lg font-black text-slate-900">01608414032</Text>
                <Text className="text-[10px] font-black bg-indigo-50 text-indigo-600 px-2 py-1 rounded">{t("paywall.personalLabel")}</Text>
              </View>
              <Text className="text-xs text-slate-600 leading-normal font-semibold">
                {t("paywall.manualStep2", { amount: PLANS.find(p => p.id === selectedPlanId)?.price || "" })}
              </Text>
              <Text className="text-xs text-slate-600 leading-normal font-semibold">
                {t("paywall.manualStep3")}
              </Text>
            </View>

            <Text className="text-xs font-extrabold text-slate-400 uppercase tracking-wider mb-2 ml-1">{t("paywall.transactionIdLabel")}</Text>
            <TextInput
              value={trxId}
              onChangeText={setTrxId}
              placeholder="e.g. A1B2C3D4"
              placeholderTextColor="#94A3B8"
              autoCapitalize="characters"
              style={{ backgroundColor: "white", borderWidth: 1, borderColor: "#E2E8F0", paddingHorizontal: 16, paddingVertical: 12, borderRadius: 16, color: "#1E293B", fontWeight: "bold", fontSize: 14, marginBottom: 2 }}
            />
          </View>
        )}
      </ScrollView>

      {/* Footer Purchase Action */}
      <View className="bg-white border-t border-gray-100 px-6 py-4">
        {paymentMethod === "AUTO" ? (
          <TouchableOpacity
            onPress={handlePurchase}
            disabled={isCreatingPayment}
            className="w-full bg-emerald-500 py-4 rounded-2xl items-center justify-center shadow flex-row space-x-2.5 active:bg-emerald-600"
          >
            {isCreatingPayment ? (
              <ActivityIndicator color="white" size="small" />
            ) : (
              <>
                <Text className="text-white font-extrabold text-base">{t("paywall.payWithBkash")}</Text>
                <Ionicons name="shield-checkmark" size={18} color="white" />
              </>
            )}
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            onPress={handleVerifyPersonal}
            disabled={isVerifyingPersonal}
            className="w-full bg-indigo-500 py-4 rounded-2xl items-center justify-center shadow flex-row space-x-2.5 active:bg-indigo-600"
          >
            {isVerifyingPersonal ? (
              <ActivityIndicator color="white" size="small" />
            ) : (
              <>
                <Text className="text-white font-extrabold text-base">{t("paywall.verifyActivate")}</Text>
                <Ionicons name="checkmark-done-circle" size={18} color="white" />
              </>
            )}
          </TouchableOpacity>
        )}
        <Text className="text-center text-[10px] text-gray-400 mt-2.5 font-medium">
          {t("paywall.securePayment")}
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#F9FAFB" },
  absoluteContainer: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, zIndex: 50, backgroundColor: "#fff" },
});

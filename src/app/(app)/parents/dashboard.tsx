import React, { useState } from "react";
import { View, Text, TouchableOpacity, ActivityIndicator, StyleSheet, ScrollView, TextInput } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useGetParentDashboardQuery, useRequestLinkChildMutation, useConfirmLinkChildMutation } from "@/redux/api/accountsApi";
import { Ionicons } from "@expo/vector-icons";
import Toast from "react-native-toast-message";
import { useTranslation } from "react-i18next";

export default function ParentsDashboardScreen() {
  const router = useRouter();
  const { t } = useTranslation();

  const { data, isLoading, error, refetch } = useGetParentDashboardQuery();
  const [requestLinkChild, { isLoading: isRequesting }] = useRequestLinkChildMutation();
  const [confirmLinkChild, { isLoading: isConfirming }] = useConfirmLinkChildMutation();

  const [childPhone, setChildPhone] = useState("");
  const [code, setCode] = useState("");
  const [codeSent, setCodeSent] = useState(false);

  const handleRequestLink = async () => {
    if (!childPhone.trim()) {
      Toast.show({ type: "error", text1: t("parents.phoneRequired") });
      return;
    }

    try {
      await requestLinkChild({ childPhone }).unwrap();
      setCodeSent(true);
      Toast.show({
        type: "success",
        text1: t("parents.codeSentToastTitle"),
        text2: t("parents.codeSentToastDesc"),
      });
    } catch (err: any) {
      console.error("Link request failed:", err);
      Toast.show({
        type: "error",
        text1: t("parents.requestFailedTitle"),
        text2: err?.data?.message || t("parents.requestFailedDesc"),
      });
    }
  };

  const handleConfirmLink = async () => {
    if (!code.trim()) {
      Toast.show({ type: "error", text1: t("parents.codeRequired") });
      return;
    }

    try {
      const res = await confirmLinkChild({ childPhone, code }).unwrap();
      Toast.show({
        type: "success",
        text1: t("parents.linkedSuccessTitle"),
        text2: t("parents.linkedSuccessDesc", { name: res.childName }),
      });
      setChildPhone("");
      setCode("");
      setCodeSent(false);
      refetch();
    } catch (err: any) {
      console.error("Link confirmation failed:", err);
      Toast.show({
        type: "error",
        text1: t("parents.confirmFailedTitle"),
        text2: err?.data?.message || t("parents.confirmFailedDesc"),
      });
    }
  };

  if (isLoading) {
    return (
      <SafeAreaView style={[styles.safe, styles.centered]}>
        <ActivityIndicator size="large" color="#F97316" />
        <Text className="text-gray-500 font-semibold mt-4">{t("parents.opening")}</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header bar */}
      <View className="px-6 py-4 flex-row justify-between items-center bg-white border-b border-gray-100 shadow-sm">
        <TouchableOpacity onPress={() => router.canGoBack() ? router.back() : router.replace("/(app)/(tabs)")} className="p-1">
          <Ionicons name="arrow-back" size={24} color="#374151" />
        </TouchableOpacity>
        <Text className="text-lg font-black text-gray-800">{t("parents.title")}</Text>
        <TouchableOpacity onPress={() => refetch()} className="p-1">
          <Ionicons name="refresh" size={20} color="#F97316" />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={{ flexGrow: 1 }} className="px-6 py-6" showsVerticalScrollIndicator={false}>

        {/* Intro Banner */}
        <View className="bg-orange-50 border border-orange-100 p-5 rounded-3xl mb-6">
          <View className="flex-row items-center space-x-3 mb-2">
            <Text className="text-2xl">👨‍👩‍👦</Text>
            <Text className="text-base font-black text-orange-950">{t("parents.trackProgress")}</Text>
          </View>
          <Text className="text-xs font-semibold text-orange-800 leading-relaxed">
            {t("parents.trackProgressDesc")}
          </Text>
        </View>

        {/* Link Child Form */}
        <View className="bg-white border border-gray-100 p-5 rounded-3xl mb-6 shadow-sm">
          <Text className="text-[15px] font-black text-gray-800 mb-1">{t("parents.addChild")}</Text>
          <Text className="text-xs font-semibold text-gray-400 mb-4">
            {codeSent ? t("parents.codeSentDesc") : t("parents.addChildDesc")}
          </Text>

          {!codeSent ? (
            <View className="flex-row gap-3">
              <View className="flex-1 bg-gray-50 border border-gray-100 rounded-2xl px-4 py-2 flex-row items-center gap-2">
                <Ionicons name="call-outline" size={18} color="#9CA3AF" />
                <TextInput
                  className="flex-1 text-sm font-semibold text-gray-800"
                  placeholder={t("parents.phonePlaceholder")}
                  placeholderTextColor="#9CA3AF"
                  value={childPhone}
                  onChangeText={setChildPhone}
                  keyboardType="phone-pad"
                />
              </View>

              <TouchableOpacity
                onPress={handleRequestLink}
                disabled={isRequesting}
                className="bg-orange-500 px-5 rounded-2xl justify-center items-center active:bg-orange-600"
              >
                {isRequesting ? (
                  <ActivityIndicator color="white" size="small" />
                ) : (
                  <Text className="text-white font-extrabold text-sm">{t("parents.sendCode")}</Text>
                )}
              </TouchableOpacity>
            </View>
          ) : (
            <View className="gap-3">
              <View className="flex-row gap-3">
                <View className="flex-1 bg-gray-50 border border-gray-100 rounded-2xl px-4 py-2 flex-row items-center gap-2">
                  <Ionicons name="keypad-outline" size={18} color="#9CA3AF" />
                  <TextInput
                    className="flex-1 text-sm font-semibold text-gray-800"
                    placeholder={t("parents.codePlaceholder")}
                    placeholderTextColor="#9CA3AF"
                    value={code}
                    onChangeText={setCode}
                    keyboardType="number-pad"
                  />
                </View>
                <TouchableOpacity
                  onPress={handleConfirmLink}
                  disabled={isConfirming}
                  className="bg-orange-500 px-5 rounded-2xl justify-center items-center active:bg-orange-600"
                >
                  {isConfirming ? (
                    <ActivityIndicator color="white" size="small" />
                  ) : (
                    <Text className="text-white font-extrabold text-sm">{t("parents.confirmLink")}</Text>
                  )}
                </TouchableOpacity>
              </View>
              <TouchableOpacity onPress={() => { setCodeSent(false); setCode(""); }}>
                <Text className="text-xs font-bold text-gray-400 text-center">{t("common.cancel")}</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Linked Children List */}
        <Text className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3.5 ml-2">
          {t("parents.linkedChildren")}
        </Text>

        {error ? (
          <View className="p-6 bg-red-50 border border-red-100 rounded-3xl items-center">
            <Text className="text-red-700 font-bold text-center">{t("parents.loadError")}</Text>
          </View>
        ) : !data?.children || data.children.length === 0 ? (
          <View className="items-center py-10 bg-white border border-gray-100 rounded-3xl shadow-sm">
            <Text className="text-4xl mb-2">🔭</Text>
            <Text className="text-gray-400 font-bold text-[15px]">{t("parents.noChildren")}</Text>
            <Text className="text-xs text-gray-400 mt-1">{t("parents.noChildrenDesc")}</Text>
          </View>
        ) : (
          <View className="space-y-4">
            {data.children.map((child) => (
              <View key={child.id} className="bg-white border border-gray-100 p-5 rounded-3xl shadow-sm">
                {/* Child header */}
                <View className="flex-row justify-between items-center mb-3">
                  <View>
                    <Text className="text-base font-black text-gray-800">{child.name}</Text>
                    {child.phone && (
                      <Text className="text-xs font-semibold text-gray-400 mt-0.5">{child.phone}</Text>
                    )}
                  </View>
                  <View className="flex-row items-center gap-1 bg-orange-50 px-2.5 py-1 rounded-full border border-orange-100">
                    <Ionicons name="flame" size={14} color="#F97316" />
                    <Text className="text-xs font-bold text-orange-800">{t("parents.daysStreak", { n: child.streak })}</Text>
                  </View>
                </View>

                {/* Child stats block */}
                <View className="flex-row justify-between pt-3 border-t border-gray-50">
                  <View>
                    <Text className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">{t("parents.totalXp")}</Text>
                    <Text className="text-[15px] font-black text-gray-800 mt-0.5">{child.xpTotal} XP</Text>
                  </View>
                  <View>
                    <Text className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">{t("parents.weeklyXp")}</Text>
                    <Text className="text-[15px] font-black text-orange-500 mt-0.5">{child.weeklyXp} XP</Text>
                  </View>
                  <View>
                    <Text className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">{t("parents.livesLeft")}</Text>
                    <Text className="text-[15px] font-black text-red-500 mt-0.5">❤️ {child.lives}</Text>
                  </View>
                </View>

                {/* Calendar summary indicator */}
                {child.activityCalendar && child.activityCalendar.length > 0 && (
                  <View className="mt-3.5 pt-3.5 border-t border-gray-50">
                    <Text className="text-[10px] font-bold text-gray-400 uppercase tracking-wide mb-1.5">
                      {t("parents.recentActivity")}
                    </Text>
                    <View className="flex-row gap-1 flex-wrap">
                      {child.activityCalendar.slice(0, 10).map((dateStr, idx) => (
                        <View key={idx} className="bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">
                          <Text className="text-[9px] font-bold text-emerald-700">
                            {new Date(dateStr).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}
                          </Text>
                        </View>
                      ))}
                    </View>
                  </View>
                )}
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#F9FAFB" },
  centered: { alignItems: "center", justifyContent: "center" },
});

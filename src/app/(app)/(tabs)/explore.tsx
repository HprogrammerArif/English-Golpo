import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { Image } from "expo-image";
import { useAppSelector } from "@/redux/hooks";
import { selectCurrentUser } from "@/redux/features/auth/authSlice";
import { useGetStoriesQuery } from "@/redux/api/storyApi";
import { useRouter } from "expo-router";

const STORIES_THUMB = require("@/assets/images/onboarding/stories_hero.png");
const AUDIO_THUMB = require("@/assets/images/onboarding/audio_hero.png");

const LEVELS = [
  { id: 0, label: "All Stories", labelBn: "সব গল্প" },
  { id: 1, label: "Kids Phonics", labelBn: "লেভেল ১ (সহজ)" },
  { id: 2, label: "Elementary", labelBn: "লেভেল ২ (গল্প)" },
  { id: 3, label: "Intermediate", labelBn: "লেভেল ৩ (স্কুল)" },
  { id: 4, label: "Advanced", labelBn: "লেভেল ৪ (উচ্চতর)" },
];

const LEVEL_COLORS = ["#10B981", "#059669", "#2563EB", "#7C3AED", "#D97706"];

const STORY_THUMB_COLORS = [
  ["#D1FAE5", "#059669"],
  ["#DBEAFE", "#2563EB"],
  ["#EDE9FE", "#7C3AED"],
  ["#FEF3C7", "#D97706"],
  ["#FCE7F3", "#DB2777"],
];

export default function ExploreScreen() {
  const router = useRouter();
  const user = useAppSelector(selectCurrentUser);
  const [query, setQuery] = useState("");
  const [activeLevel, setActiveLevel] = useState(0);

  const { data: stories, isLoading, error, refetch, isFetching } = useGetStoriesQuery({
    path: user?.learningPath || "KIDS",
  });

  const isPremiumUser = user?.role === "PREMIUM";

  const handleStoryPress = (story: any) => {
    const isLocked = story.isPremium && !isPremiumUser;
    if (isLocked) {
      router.push({
        pathname: "/(app)/subscription/paywall",
        params: { storyId: story.id },
      } as any);
    } else {
      router.push(`/(app)/stories/${story.id}` as any);
    }
  };

  const storyList = Array.isArray(stories)
    ? stories
    : stories && typeof stories === "object" && "stories" in (stories as any) && Array.isArray((stories as any).stories)
    ? (stories as any).stories
    : [];

  const filteredStories = storyList.filter((story: any) => {
    const matchesSearch =
      query === "" ||
      (story.title && story.title.toLowerCase().includes(query.toLowerCase())) ||
      (story.titleBn && story.titleBn.toLowerCase().includes(query.toLowerCase()));
    const matchesLevel = activeLevel === 0 || story.level === activeLevel;
    return matchesSearch && matchesLevel;
  });

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      {/* ── Header ─────────────────────────────────────────── */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.heading}>Story Library 📚</Text>
            <Text style={styles.headingSub}>
              গল্প পড়ুন ও অডিও শুনুন ({storyList.length} stories available)
            </Text>
          </View>
          <View style={styles.headerActions}>
            <TouchableOpacity
              style={styles.headerBtn}
              onPress={() => refetch()}
              activeOpacity={0.7}
            >
              <Ionicons name="refresh" size={17} color="#059669" />
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.headerBtn, { backgroundColor: "#ECFDF5" }]}
              onPress={() => router.push("/(app)/stories/download-manager" as any)}
              activeOpacity={0.7}
            >
              <Ionicons name="download-outline" size={17} color="#059669" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Search Bar */}
        <View style={styles.searchRow}>
          <Ionicons name="search-outline" size={18} color="#94A3B8" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search stories by name or keyword..."
            placeholderTextColor="#94A3B8"
            value={query}
            onChangeText={setQuery}
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="search"
            underlineColorAndroid="transparent"
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => setQuery("")} activeOpacity={0.7}>
              <Ionicons name="close-circle" size={18} color="#94A3B8" />
            </TouchableOpacity>
          )}
        </View>

        {/* Level Filter Chips */}
        <FlatList
          data={LEVELS}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.chips}
          renderItem={({ item }) => {
            const isActive = activeLevel === item.id;
            return (
              <TouchableOpacity
                style={[
                  styles.chip,
                  isActive && { backgroundColor: LEVEL_COLORS[item.id] },
                ]}
                onPress={() => setActiveLevel(item.id)}
                activeOpacity={0.8}
              >
                <Text style={[styles.chipText, isActive && styles.chipTextActive]}>
                  {item.label}
                </Text>
              </TouchableOpacity>
            );
          }}
        />
      </View>

      {/* ── Story Grid / List ──────────────────────────────── */}
      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#10B981" />
          <Text style={styles.loadingText}>Loading curated stories...</Text>
        </View>
      ) : error ? (
        <View style={styles.center}>
          <Ionicons name="cloud-offline-outline" size={48} color="#94A3B8" />
          <Text style={styles.errorText}>Could not load stories</Text>
          <Text style={styles.errorSub}>Please check your connection and retry</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={() => refetch()} activeOpacity={0.8}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={filteredStories}
          keyExtractor={(item: any) => item.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isFetching && !isLoading}
              onRefresh={refetch}
              colors={["#10B981"]}
            />
          }
          ListEmptyComponent={
            <View style={styles.empty}>
              <Ionicons name="book-outline" size={48} color="#94A3B8" />
              <Text style={styles.emptyTitle}>No Stories Found</Text>
              <Text style={styles.emptySub}>
                Try adjusting your search query or level filter.
              </Text>
            </View>
          }
          renderItem={({ item, index }: any) => {
            const isLocked = item.isPremium && !isPremiumUser;
            const thumbColors = STORY_THUMB_COLORS[index % STORY_THUMB_COLORS.length];
            const durationMin = item.durationSeconds
              ? Math.round(item.durationSeconds / 60)
              : 3;

            return (
              <TouchableOpacity
                onPress={() => handleStoryPress(item)}
                activeOpacity={0.88}
                style={styles.storyCard}
              >
                {/* Story Image / Cover Thumbnail */}
                <View style={styles.thumbWrapper}>
                  <Image
                    source={
                      item.illustrationUrl
                        ? { uri: item.illustrationUrl }
                        : index % 2 === 0
                        ? STORIES_THUMB
                        : AUDIO_THUMB
                    }
                    style={styles.thumbImage}
                    contentFit="cover"
                    transition={200}
                  />
                  <LinearGradient
                    colors={["transparent", "rgba(0,0,0,0.6)"]}
                    style={styles.thumbGradient}
                  />

                  {/* Level Tag Overlay */}
                  <View style={styles.thumbLevelTag}>
                    <Text style={styles.thumbLevelText}>Lv. {item.level || 1}</Text>
                  </View>

                  {/* Audio Pill */}
                  <View style={styles.thumbAudioPill}>
                    <Ionicons name="volume-medium" size={10} color="#FFFFFF" />
                    <Text style={styles.thumbAudioText}>{durationMin}m</Text>
                  </View>

                  {isLocked && (
                    <View style={styles.lockOverlay}>
                      <Ionicons name="lock-closed" size={20} color="#FFFFFF" />
                    </View>
                  )}
                </View>

                {/* Story Info */}
                <View style={styles.storyInfo}>
                  <View style={styles.storyBadgeRow}>
                    {item.isPremium && (
                      <View style={styles.premiumTag}>
                        <Ionicons name="sparkles" size={9} color="#B45309" />
                        <Text style={styles.premiumTagText}>PREMIUM</Text>
                      </View>
                    )}
                    {item.nctbClass && (
                      <View style={styles.nctbTag}>
                        <Text style={styles.nctbTagText}>Class {item.nctbClass}</Text>
                      </View>
                    )}
                  </View>

                  <Text style={styles.storyTitle} numberOfLines={1}>
                    {item.title}
                  </Text>
                  <Text style={styles.storyTitleBn} numberOfLines={1}>
                    {item.titleBn || "বাংলা অর্থ ও ব্যাখ্যা"}
                  </Text>

                  <View style={styles.storyMeta}>
                    <View style={styles.metaItem}>
                      <Ionicons name="flash-outline" size={11} color="#059669" />
                      <Text style={[styles.metaText, { color: "#059669", fontWeight: "700" }]}>
                        +25 XP
                      </Text>
                    </View>
                    <View style={styles.metaItem}>
                      <Ionicons name="text-outline" size={11} color="#64748B" />
                      <Text style={styles.metaText}>{item.wordCount || 120} words</Text>
                    </View>
                  </View>
                </View>

                {/* Right Action Chevron */}
                <View style={styles.arrowWrap}>
                  <View
                    style={[
                      styles.arrowCircle,
                      isLocked && { backgroundColor: "#FEF3C7" },
                    ]}
                  >
                    <Ionicons
                      name={isLocked ? "lock-closed" : "play"}
                      size={13}
                      color={isLocked ? "#D97706" : "#059669"}
                    />
                  </View>
                </View>
              </TouchableOpacity>
            );
          }}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  header: {
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 4,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 10,
  },
  heading: {
    fontSize: 22,
    fontWeight: "900",
    color: "#0F172A",
    letterSpacing: -0.3,
  },
  headingSub: {
    fontSize: 12,
    color: "#64748B",
    fontWeight: "600",
    marginTop: 2,
  },
  headerActions: {
    flexDirection: "row",
    gap: 6,
  },
  headerBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
  },
  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F1F5F9",
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 42,
    gap: 8,
    marginBottom: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 13.5,
    color: "#0F172A",
    fontWeight: "500",
    paddingVertical: 0,
  },
  chips: {
    gap: 8,
    paddingBottom: 8,
  },
  chip: {
    paddingHorizontal: 14,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
  },
  chipText: {
    fontSize: 11.5,
    fontWeight: "700",
    color: "#64748B",
  },
  chipTextActive: {
    color: "#FFFFFF",
  },
  list: {
    padding: 16,
    paddingBottom: 40,
  },
  storyCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    marginBottom: 10,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  thumbWrapper: {
    width: 86,
    height: 86,
    position: "relative",
    overflow: "hidden",
  },
  thumbImage: {
    width: "100%",
    height: "100%",
  },
  thumbGradient: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  thumbLevelTag: {
    position: "absolute",
    top: 6,
    left: 6,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 5,
  },
  thumbLevelText: {
    fontSize: 9,
    fontWeight: "800",
    color: "#FFFFFF",
  },
  thumbAudioPill: {
    position: "absolute",
    bottom: 6,
    left: 6,
    backgroundColor: "rgba(5, 150, 105, 0.9)",
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 5,
  },
  thumbAudioText: {
    fontSize: 9,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  lockOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.45)",
    alignItems: "center",
    justifyContent: "center",
  },
  storyInfo: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  storyBadgeRow: {
    flexDirection: "row",
    gap: 4,
    marginBottom: 3,
  },
  premiumTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    backgroundColor: "#FEF3C7",
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 5,
  },
  premiumTagText: {
    fontSize: 8.5,
    fontWeight: "800",
    color: "#B45309",
  },
  nctbTag: {
    backgroundColor: "#EDE9FE",
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 5,
  },
  nctbTagText: {
    fontSize: 8.5,
    fontWeight: "800",
    color: "#6D28D9",
  },
  storyTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: "#0F172A",
  },
  storyTitleBn: {
    fontSize: 11.5,
    fontWeight: "500",
    color: "#64748B",
    marginTop: 1,
  },
  storyMeta: {
    flexDirection: "row",
    gap: 10,
    marginTop: 6,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  metaText: {
    fontSize: 10.5,
    color: "#64748B",
    fontWeight: "600",
  },
  arrowWrap: {
    paddingRight: 12,
  },
  arrowCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#ECFDF5",
    alignItems: "center",
    justifyContent: "center",
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
  },
  loadingText: {
    marginTop: 10,
    color: "#64748B",
    fontWeight: "600",
    fontSize: 13,
  },
  errorText: {
    fontSize: 15,
    fontWeight: "800",
    color: "#1E293B",
    marginTop: 10,
  },
  errorSub: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 2,
    marginBottom: 14,
  },
  retryBtn: {
    backgroundColor: "#059669",
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 16,
  },
  retryText: {
    color: "#FFFFFF",
    fontWeight: "800",
    fontSize: 13,
  },
  empty: {
    alignItems: "center",
    paddingTop: 48,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: "#334155",
    marginTop: 10,
  },
  emptySub: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 3,
  },
});

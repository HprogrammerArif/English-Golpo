import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  useWindowDimensions,
  Platform,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { Image } from "expo-image";
import { useAppSelector } from "@/redux/hooks";
import { selectCurrentUser } from "@/redux/features/auth/authSlice";
import { useGetStreakQuery, useGetDailyGoalQuery } from "@/redux/api/gamificationApi";
import { useGetStoriesQuery } from "@/redux/api/storyApi";
import { useRouter } from "expo-router";
import { selectLastReadStoryId } from "@/redux/features/progress/progressSlice";
import { GradientButton } from "@/components/GradientButton";

const STORIES_THUMB = require("@/assets/images/onboarding/stories_hero.png");
const AUDIO_THUMB = require("@/assets/images/onboarding/audio_hero.png");

const PATH_CONFIG: Record<
  string,
  { label: string; tagBn: string; color: readonly [string, string]; icon: keyof typeof Ionicons.glyphMap }
> = {
  KIDS: {
    label: "Kids English",
    tagBn: "বাচ্চাদের গল্প ও ছড়া",
    color: ["#10B981", "#059669"] as const,
    icon: "happy-outline",
  },
  TEEN: {
    label: "Teens & Academic",
    tagBn: "টিনএজ ও ব্যাকরণ",
    color: ["#059669", "#047857"] as const,
    icon: "school-outline",
  },
  SPOKEN: {
    label: "Spoken English",
    tagBn: "দৈনন্দিন কথা বলা",
    color: ["#2563EB", "#1D4ED8"] as const,
    icon: "chatbubbles-outline",
  },
  IELTS: {
    label: "IELTS & Career",
    tagBn: "আইইএলটিএস প্রস্তুতি",
    color: ["#7C3AED", "#6D28D9"] as const,
    icon: "trophy-outline",
  },
  JOB: {
    label: "Job English",
    tagBn: "চাকরির ইংরেজি",
    color: ["#8B5CF6", "#7C3AED"] as const,
    icon: "briefcase-outline",
  },
};

const DAYS_OF_WEEK = ["M", "T", "W", "T", "F", "S", "S"];

export default function HomeScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const [refreshing, setRefreshing] = useState(false);

  const user = useAppSelector(selectCurrentUser);
  const lastReadStoryId = useAppSelector(selectLastReadStoryId);
  const { data: streakData, refetch: refetchStreak } = useGetStreakQuery();
  const { data: dailyGoalData, refetch: refetchDailyGoal } = useGetDailyGoalQuery();
  const { data: storiesData, refetch: refetchStories } = useGetStoriesQuery({
    path: user?.learningPath || "KIDS",
  });

  const name = user?.name?.split(" ")[0] || "Learner";
  const streak = streakData?.currentStreak || 1;
  const gems = user?.gems || 45;
  const lives = user?.lives ?? 5;
  const isPremium = user?.role === "PREMIUM";
  const pathKey = (user?.learningPath || "KIDS").toUpperCase();
  const pathCfg = PATH_CONFIG[pathKey] || PATH_CONFIG.KIDS;

  const storyList = Array.isArray(storiesData)
    ? storiesData
    : (storiesData as any)?.stories || [];

  const currentHeroStory = lastReadStoryId
    ? storyList.find((s: any) => s.id === lastReadStoryId) || storyList[0]
    : storyList[0];

  const featuredStories = storyList.slice(0, 5);

  const dailyEarned = dailyGoalData?.earned ?? 0;
  const dailyTarget = dailyGoalData?.target ?? 50;
  const dailyPct = Math.min(100, Math.round((dailyEarned / dailyTarget) * 100));

  // Time based greeting
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good Morning" : hour < 17 ? "Good Afternoon" : "Good Evening";
  const greetingBn = hour < 12 ? "সুপ্রভাত" : hour < 17 ? "শুভ অপরাহ্ন" : "শুভ সন্ধ্যা";

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([refetchStreak(), refetchStories(), refetchDailyGoal()]);
    setRefreshing(false);
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      {/* ── 1. Top HUD Header ────────────────────────────────────────── */}
      <View style={styles.header}>
        {/* Left: User Profile & Greeting */}
        <TouchableOpacity
          style={styles.profileBtn}
          onPress={() => router.push("/(app)/(tabs)/profile")}
          activeOpacity={0.8}
        >
          <View style={styles.avatarWrap}>
            <LinearGradient
              colors={["#10B981", "#059669"]}
              style={styles.avatarGradient}
            >
              <Text style={styles.avatarLetter}>{name[0]?.toUpperCase()}</Text>
            </LinearGradient>
            <View style={styles.levelBadgeMini}>
              <Text style={styles.levelTextMini}>Lv.1</Text>
            </View>
          </View>

          <View style={styles.greetingWrap}>
            <Text style={styles.greetingSub}>{greetingBn} 👋</Text>
            <Text style={styles.greetingName} numberOfLines={1}>
              {name}
            </Text>
          </View>
        </TouchableOpacity>

        {/* Right: Gamification HUD (Streak, Gems, Lives) */}
        <View style={styles.hudGroup}>
          {/* Streak Flame */}
          <TouchableOpacity
            style={styles.streakPill}
            onPress={() => router.push("/(app)/(tabs)/practice")}
            activeOpacity={0.7}
          >
            <Text style={styles.streakEmoji}>🔥</Text>
            <Text style={styles.streakNumber}>{streak}</Text>
          </TouchableOpacity>

          {/* Gems Counter */}
          <TouchableOpacity
            style={styles.gemPill}
            onPress={() => router.push("/(app)/shop" as any)}
            activeOpacity={0.7}
          >
            <Ionicons name="diamond" size={13} color="#2563EB" />
            <Text style={styles.gemNumber}>{gems}</Text>
          </TouchableOpacity>

          {/* Lives Heart */}
          <View style={styles.heartPill}>
            <Ionicons name="heart" size={14} color="#EF4444" />
            <Text style={styles.heartNumber}>{isPremium ? "∞" : lives}</Text>
          </View>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollBody}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={["#10B981"]} />}
      >
        {/* ── 2. Today's Quest Hero Card (Featured Daily Mission) ─────── */}
        <View style={styles.heroSection}>
          <LinearGradient
            colors={["#064E3B", "#065F46", "#047857"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.heroCard}
          >
            {/* Top Row: Path Badge + Change Link */}
            <View style={styles.heroTopRow}>
              <View style={styles.pathBadgeWrap}>
                <Ionicons name={pathCfg.icon} size={13} color="#D1FAE5" />
                <Text style={styles.pathBadgeText}>{pathCfg.label}</Text>
              </View>

              <TouchableOpacity
                style={styles.changePathBtn}
                onPress={() => router.push("/(app)/paths" as any)}
                activeOpacity={0.7}
              >
                <Text style={styles.changePathText}>Change Track ➔</Text>
              </TouchableOpacity>
            </View>

            {/* Story Quest Details */}
            <View style={styles.questContentRow}>
              <View style={styles.questTextWrap}>
                <View style={styles.questTag}>
                  <Text style={styles.questTagText}>⭐ TODAY&apos;S MISSION</Text>
                </View>
                <Text style={styles.questTitle} numberOfLines={2}>
                  {currentHeroStory?.title || "The Little Adventurer"}
                </Text>
                <Text style={styles.questTitleBn} numberOfLines={1}>
                  {currentHeroStory?.titleBn || "ছোট্ট অভিযাত্রীর গল্প"}
                </Text>

                {/* Metadata Pills */}
                <View style={styles.questMetaRow}>
                  <View style={styles.metaChip}>
                    <Ionicons name="time-outline" size={12} color="#A7F3D0" />
                    <Text style={styles.metaChipText}>
                      {currentHeroStory?.durationSeconds
                        ? Math.round(currentHeroStory.durationSeconds / 60)
                        : 3}{" "}
                      min
                    </Text>
                  </View>
                  <View style={styles.metaChip}>
                    <Ionicons name="sparkles" size={12} color="#FBBF24" />
                    <Text style={[styles.metaChipText, { color: "#FDE68A" }]}>+25 XP</Text>
                  </View>
                  <View style={styles.metaChip}>
                    <Ionicons name="volume-medium" size={12} color="#A7F3D0" />
                    <Text style={styles.metaChipText}>Audio Ready</Text>
                  </View>
                </View>
              </View>

              {/* Story Thumbnail Cover */}
              <View style={styles.questCoverWrap}>
                <Image
                  source={STORIES_THUMB}
                  style={styles.questCoverImage}
                  contentFit="cover"
                  transition={300}
                />
                <View style={styles.playIconOverlay}>
                  <Ionicons name="play" size={18} color="#FFFFFF" />
                </View>
              </View>
            </View>

            {/* Action CTA Button */}
            <TouchableOpacity
              style={styles.questActionBtn}
              onPress={() => {
                if (currentHeroStory?.id) {
                  router.push(`/(app)/stories/${currentHeroStory.id}` as any);
                } else {
                  router.push("/(app)/(tabs)/explore");
                }
              }}
              activeOpacity={0.88}
            >
              <Text style={styles.questActionText}>Start Listening & Reading</Text>
              <Ionicons name="arrow-forward-circle" size={20} color="#065F46" />
            </TouchableOpacity>
          </LinearGradient>
        </View>

        {/* ── 3. Daily Goal & Streak Adventure Strip ─────────────────── */}
        <View style={styles.gamifySection}>
          <View style={styles.gamifyCard}>
            {/* Top Info */}
            <View style={styles.gamifyHeader}>
              <View style={styles.gamifyTitleWrap}>
                <Ionicons name="flame" size={18} color="#F59E0B" />
                <Text style={styles.gamifyTitle}>Daily Streak: {streak} Days</Text>
              </View>
              <Text style={styles.gamifyXpGoal}>
                <Text style={styles.gamifyXpCurrent}>{dailyEarned}</Text> / {dailyTarget} XP
              </Text>
            </View>

            {/* Progress Bar */}
            <View style={styles.progressBarTrack}>
              <LinearGradient
                colors={["#F59E0B", "#10B981"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={[styles.progressBarFill, { width: `${Math.max(8, dailyPct)}%` }]}
              />
            </View>

            {/* Weekly Days Dots */}
            <View style={styles.daysRow}>
              {DAYS_OF_WEEK.map((day, idx) => {
                const isCurrentDay = idx === 3; // active sample day
                const isCompleted = idx <= 3;
                return (
                  <View key={idx} style={styles.dayCol}>
                    <View
                      style={[
                        styles.dayCircle,
                        isCompleted && styles.dayCircleCompleted,
                        isCurrentDay && styles.dayCircleCurrent,
                      ]}
                    >
                      {isCompleted ? (
                        <Ionicons name="checkmark" size={11} color="#FFFFFF" />
                      ) : (
                        <Text style={styles.dayDotText}>{day}</Text>
                      )}
                    </View>
                    <Text style={styles.dayLabel}>{day}</Text>
                  </View>
                );
              })}
            </View>
          </View>
        </View>

        {/* ── 4. Quick Power Tools (Speak, Explore, Vocab) ───────────── */}
        <View style={styles.powerToolsSection}>
          <Text style={styles.sectionHeaderTitle}>⚡ Smart Practice</Text>
          <View style={styles.powerToolsRow}>
            {/* Pronunciation Coach */}
            <TouchableOpacity
              style={[styles.powerToolCard, { backgroundColor: "#EFF6FF", borderColor: "#BFDBFE" }]}
              onPress={() => router.push("/(app)/(tabs)/practice")}
              activeOpacity={0.85}
            >
              <View style={[styles.powerToolIconBox, { backgroundColor: "#DBEAFE" }]}>
                <Ionicons name="mic" size={20} color="#2563EB" />
              </View>
              <Text style={styles.powerToolTitle}>AI Speech</Text>
              <Text style={styles.powerToolSub}>উচ্চারণ অনুশীলন</Text>
            </TouchableOpacity>

            {/* Stories Explorer */}
            <TouchableOpacity
              style={[styles.powerToolCard, { backgroundColor: "#ECFDF5", borderColor: "#A7F3D0" }]}
              onPress={() => router.push("/(app)/(tabs)/explore")}
              activeOpacity={0.85}
            >
              <View style={[styles.powerToolIconBox, { backgroundColor: "#D1FAE5" }]}>
                <Ionicons name="book" size={20} color="#059669" />
              </View>
              <Text style={styles.powerToolTitle}>Stories</Text>
              <Text style={styles.powerToolSub}>১০০+ মজার গল্প</Text>
            </TouchableOpacity>

            {/* Daily Quiz & Vocab */}
            <TouchableOpacity
              style={[styles.powerToolCard, { backgroundColor: "#FAF5FF", borderColor: "#E9D5FF" }]}
              onPress={() => router.push("/(app)/quiz/daily" as any)}
              activeOpacity={0.85}
            >
              <View style={[styles.powerToolIconBox, { backgroundColor: "#EDE9FE" }]}>
                <Ionicons name="flash" size={20} color="#7C3AED" />
              </View>
              <Text style={styles.powerToolTitle}>Daily Quiz</Text>
              <Text style={styles.powerToolSub}>দ্রুত শব্দ কুইজ</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* ── 5. Recommended Stories Carousel ───────────────────────── */}
        <View style={styles.carouselSection}>
          <View style={styles.sectionHeaderRow}>
            <View>
              <Text style={styles.sectionHeaderTitle}>📖 Recommended for You</Text>
              <Text style={styles.sectionHeaderSub}>আপনার লেভেলের আকর্ষণীয় গল্পসমূহ</Text>
            </View>
            <TouchableOpacity
              onPress={() => router.push("/(app)/(tabs)/explore")}
              activeOpacity={0.7}
            >
              <Text style={styles.seeAllText}>See All ➔</Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalCardsScroll}
          >
            {featuredStories.length > 0 ? (
              featuredStories.map((item: any, index: number) => {
                const durationMin = item.durationSeconds
                  ? Math.round(item.durationSeconds / 60)
                  : 3;
                return (
                  <TouchableOpacity
                    key={item.id || index}
                    style={styles.storyCardItem}
                    onPress={() => router.push(`/(app)/stories/${item.id}` as any)}
                    activeOpacity={0.88}
                  >
                    <View style={styles.storyImageWrap}>
                      <Image
                        source={index % 2 === 0 ? STORIES_THUMB : AUDIO_THUMB}
                        style={styles.storyCardImage}
                        contentFit="cover"
                        transition={300}
                      />
                      <LinearGradient
                        colors={["transparent", "rgba(0,0,0,0.65)"]}
                        style={styles.storyImageGradient}
                      />
                      <View style={styles.storyLevelBadge}>
                        <Text style={styles.storyLevelBadgeText}>Level {item.level || 1}</Text>
                      </View>
                      <View style={styles.storyDurationPill}>
                        <Ionicons name="volume-medium" size={11} color="#FFFFFF" />
                        <Text style={styles.storyDurationText}>{durationMin} min</Text>
                      </View>
                    </View>

                    <View style={styles.storyCardBody}>
                      <Text style={styles.storyCardTitle} numberOfLines={1}>
                        {item.title}
                      </Text>
                      <Text style={styles.storyCardTitleBn} numberOfLines={1}>
                        {item.titleBn || "বাংলা অর্থ ও ব্যাখ্যা"}
                      </Text>
                    </View>
                  </TouchableOpacity>
                );
              })
            ) : (
              // Fallback sample story cards if empty
              [1, 2, 3].map((num) => (
                <TouchableOpacity
                  key={num}
                  style={styles.storyCardItem}
                  onPress={() => router.push("/(app)/(tabs)/explore")}
                  activeOpacity={0.88}
                >
                  <View style={styles.storyImageWrap}>
                    <Image
                      source={STORIES_THUMB}
                      style={styles.storyCardImage}
                      contentFit="cover"
                      transition={300}
                    />
                    <LinearGradient
                      colors={["transparent", "rgba(0,0,0,0.65)"]}
                      style={styles.storyImageGradient}
                    />
                    <View style={styles.storyLevelBadge}>
                      <Text style={styles.storyLevelBadgeText}>Level 1</Text>
                    </View>
                    <View style={styles.storyDurationPill}>
                      <Ionicons name="volume-medium" size={11} color="#FFFFFF" />
                      <Text style={styles.storyDurationText}>3 min</Text>
                    </View>
                  </View>
                  <View style={styles.storyCardBody}>
                    <Text style={styles.storyCardTitle} numberOfLines={1}>
                      The Magic Apple Tree
                    </Text>
                    <Text style={styles.storyCardTitleBn} numberOfLines={1}>
                      জাদুকরী আপেল গাছ
                    </Text>
                  </View>
                </TouchableOpacity>
              ))
            )}
          </ScrollView>
        </View>

        {/* ── 6. Leaderboard & League Ranking Strip ─────────────────── */}
        <View style={styles.leagueSection}>
          <TouchableOpacity
            style={styles.leagueBannerCard}
            onPress={() => router.push("/(app)/(tabs)/leaderboard")}
            activeOpacity={0.88}
          >
            <LinearGradient
              colors={["#312E81", "#1E1B4B"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0.9 }}
              style={styles.leagueGradient}
            >
              <View style={styles.trophyIconBox}>
                <Text style={styles.trophyEmoji}>🏆</Text>
              </View>
              <View style={styles.leagueTextWrap}>
                <Text style={styles.leagueTitle}>Diamond League • Top 5</Text>
                <Text style={styles.leagueSub}>
                  আপনি এই সপ্তাহে ৪ নম্বরে আছেন! লিগ চ্যাম্পিয়ন হোন।
                </Text>
              </View>
              <View style={styles.leagueArrowCircle}>
                <Ionicons name="chevron-forward" size={16} color="#FFFFFF" />
              </View>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  scrollBody: {
    paddingBottom: 36,
  },

  /* Top HUD Header */
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  profileBtn: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    marginRight: 10,
  },
  avatarWrap: {
    position: "relative",
    marginRight: 10,
  },
  avatarGradient: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarLetter: {
    fontSize: 16,
    fontWeight: "900",
    color: "#FFFFFF",
  },
  levelBadgeMini: {
    position: "absolute",
    bottom: -3,
    right: -3,
    backgroundColor: "#F59E0B",
    borderRadius: 6,
    paddingHorizontal: 3,
    paddingVertical: 1,
    borderWidth: 1.5,
    borderColor: "#FFFFFF",
  },
  levelTextMini: {
    fontSize: 8.5,
    fontWeight: "900",
    color: "#FFFFFF",
  },
  greetingWrap: {
    flex: 1,
  },
  greetingSub: {
    fontSize: 11,
    color: "#64748B",
    fontWeight: "600",
  },
  greetingName: {
    fontSize: 15,
    fontWeight: "800",
    color: "#0F172A",
    marginTop: 1,
  },
  hudGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  streakPill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FEF3C7",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 14,
    gap: 3,
    borderWidth: 1,
    borderColor: "#FDE68A",
  },
  streakEmoji: {
    fontSize: 13,
  },
  streakNumber: {
    fontSize: 12,
    fontWeight: "800",
    color: "#B45309",
  },
  gemPill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#EFF6FF",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 14,
    gap: 4,
    borderWidth: 1,
    borderColor: "#DBEAFE",
  },
  gemNumber: {
    fontSize: 12,
    fontWeight: "800",
    color: "#1D4ED8",
  },
  heartPill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FEF2F2",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 14,
    gap: 3,
    borderWidth: 1,
    borderColor: "#FEE2E2",
  },
  heartNumber: {
    fontSize: 12,
    fontWeight: "800",
    color: "#DC2626",
  },

  /* Hero Quest Card */
  heroSection: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
  },
  heroCard: {
    borderRadius: 22,
    padding: 16,
    shadowColor: "#047857",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.22,
    shadowRadius: 12,
    elevation: 4,
  },
  heroTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  pathBadgeWrap: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.18)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    gap: 5,
  },
  pathBadgeText: {
    fontSize: 11.5,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  changePathBtn: {
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  changePathText: {
    fontSize: 11.5,
    fontWeight: "700",
    color: "#A7F3D0",
  },
  questContentRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 14,
  },
  questTextWrap: {
    flex: 1,
    paddingRight: 10,
  },
  questTag: {
    alignSelf: "flex-start",
    backgroundColor: "rgba(245, 158, 11, 0.25)",
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
    marginBottom: 4,
  },
  questTagText: {
    fontSize: 9.5,
    fontWeight: "900",
    color: "#FDE68A",
    letterSpacing: 0.5,
  },
  questTitle: {
    fontSize: 18,
    fontWeight: "900",
    color: "#FFFFFF",
    letterSpacing: -0.3,
    lineHeight: 22,
  },
  questTitleBn: {
    fontSize: 12.5,
    color: "#D1FAE5",
    fontWeight: "500",
    marginTop: 2,
  },
  questMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 8,
    flexWrap: "wrap",
  },
  metaChip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.2)",
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 8,
    gap: 4,
  },
  metaChipText: {
    fontSize: 10.5,
    fontWeight: "700",
    color: "#E6FFFA",
  },
  questCoverWrap: {
    width: 78,
    height: 78,
    borderRadius: 16,
    overflow: "hidden",
    position: "relative",
    borderWidth: 2,
    borderColor: "rgba(255, 255, 255, 0.3)",
  },
  questCoverImage: {
    width: "100%",
    height: "100%",
  },
  playIconOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.3)",
    alignItems: "center",
    justifyContent: "center",
  },
  questActionBtn: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    height: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  questActionText: {
    fontSize: 14,
    fontWeight: "800",
    color: "#065F46",
  },

  /* Gamification Progress */
  gamifySection: {
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  gamifyCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  gamifyHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  gamifyTitleWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  gamifyTitle: {
    fontSize: 13,
    fontWeight: "800",
    color: "#1E293B",
  },
  gamifyXpGoal: {
    fontSize: 12,
    color: "#64748B",
    fontWeight: "600",
  },
  gamifyXpCurrent: {
    color: "#059669",
    fontWeight: "800",
  },
  progressBarTrack: {
    height: 8,
    backgroundColor: "#F1F5F9",
    borderRadius: 4,
    overflow: "hidden",
    marginBottom: 10,
  },
  progressBarFill: {
    height: "100%",
    borderRadius: 4,
  },
  daysRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 2,
  },
  dayCol: {
    alignItems: "center",
    gap: 3,
  },
  dayCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
  },
  dayCircleCompleted: {
    backgroundColor: "#10B981",
  },
  dayCircleCurrent: {
    backgroundColor: "#F59E0B",
    borderWidth: 2,
    borderColor: "#FEF3C7",
  },
  dayDotText: {
    fontSize: 9,
    fontWeight: "700",
    color: "#94A3B8",
  },
  dayLabel: {
    fontSize: 10,
    fontWeight: "600",
    color: "#64748B",
  },

  /* Smart Practice Power Tools */
  powerToolsSection: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  sectionHeaderTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: "#0F172A",
    letterSpacing: -0.2,
  },
  sectionHeaderSub: {
    fontSize: 11.5,
    color: "#64748B",
    marginTop: 1,
  },
  powerToolsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 8,
    marginTop: 8,
  },
  powerToolCard: {
    flex: 1,
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    alignItems: "center",
  },
  powerToolIconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 6,
  },
  powerToolTitle: {
    fontSize: 12.5,
    fontWeight: "800",
    color: "#0F172A",
  },
  powerToolSub: {
    fontSize: 9.5,
    fontWeight: "600",
    color: "#64748B",
    marginTop: 1,
  },

  /* Carousel Section */
  carouselSection: {
    marginBottom: 18,
  },
  sectionHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    marginBottom: 10,
  },
  seeAllText: {
    fontSize: 12.5,
    fontWeight: "700",
    color: "#059669",
  },
  horizontalCardsScroll: {
    paddingHorizontal: 16,
    gap: 12,
  },
  storyCardItem: {
    width: 155,
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  storyImageWrap: {
    width: "100%",
    height: 100,
    position: "relative",
  },
  storyCardImage: {
    width: "100%",
    height: "100%",
  },
  storyImageGradient: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  storyLevelBadge: {
    position: "absolute",
    top: 8,
    left: 8,
    backgroundColor: "rgba(0, 0, 0, 0.65)",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  storyLevelBadgeText: {
    fontSize: 9.5,
    fontWeight: "800",
    color: "#FFFFFF",
  },
  storyDurationPill: {
    position: "absolute",
    bottom: 8,
    right: 8,
    backgroundColor: "rgba(16, 185, 129, 0.9)",
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  storyDurationText: {
    fontSize: 9.5,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  storyCardBody: {
    padding: 10,
  },
  storyCardTitle: {
    fontSize: 13,
    fontWeight: "800",
    color: "#0F172A",
  },
  storyCardTitleBn: {
    fontSize: 11,
    color: "#64748B",
    marginTop: 2,
  },

  /* League Ranking Strip */
  leagueSection: {
    paddingHorizontal: 16,
  },
  leagueBannerCard: {
    borderRadius: 18,
    overflow: "hidden",
    shadowColor: "#1E1B4B",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.16,
    shadowRadius: 8,
    elevation: 3,
  },
  leagueGradient: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    gap: 12,
  },
  trophyIconBox: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  trophyEmoji: {
    fontSize: 20,
  },
  leagueTextWrap: {
    flex: 1,
  },
  leagueTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: "#FFFFFF",
  },
  leagueSub: {
    fontSize: 11,
    color: "rgba(255, 255, 255, 0.75)",
    marginTop: 2,
  },
  leagueArrowCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
});

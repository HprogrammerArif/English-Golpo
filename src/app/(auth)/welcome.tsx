import React, { useRef, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  useWindowDimensions,
  FlatList,
  ScrollView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { Image } from "expo-image";
import { GradientButton } from "@/components/GradientButton";

// Onboarding image assets
const STORIES_IMG = require("@/assets/images/onboarding/stories_hero.png");
const AUDIO_IMG = require("@/assets/images/onboarding/audio_hero.png");
const JOURNEY_IMG = require("@/assets/images/onboarding/journey_hero.png");

interface PathOption {
  id: string;
  badge: string;
  badgeColor: string;
  titleBn: string;
  titleEn: string;
  sub: string;
  icon: keyof typeof Ionicons.glyphMap;
  gradient: readonly [string, string];
  iconBg: string;
  iconColor: string;
}

const PATHS: PathOption[] = [
  {
    id: "KIDS",
    badge: "Ages 4-10 • POPULAR 🌟",
    badgeColor: "#D97706",
    titleBn: "বাচ্চাদের ইংরেজি",
    titleEn: "Kids English & Phonics",
    sub: "বর্ণমালা, ফোনেটিক্স, কার্টুন গল্প ও ছড়া (Kids Foundation)",
    icon: "happy-outline",
    gradient: ["#FFFBEB", "#FEF3C7"],
    iconBg: "#FEF3C7",
    iconColor: "#D97706",
  },
  {
    id: "TEEN",
    badge: "Ages 11-17 • RECOMMENDED 🚀",
    badgeColor: "#059669",
    titleBn: "টিনএজ ও স্কুল ইংরেজি",
    titleEn: "Teens & Academic English",
    sub: "সহজ গ্রামার টেকনিক, রিডিং স্কিল ও ক্লাসের পাঠ্য ইংরেজি",
    icon: "school-outline",
    gradient: ["#ECFDF5", "#D1FAE5"],
    iconBg: "#D1FAE5",
    iconColor: "#059669",
  },
  {
    id: "SPOKEN",
    badge: "All Ages • FLUENCY 🗣️",
    badgeColor: "#2563EB",
    titleBn: "দৈনন্দিন স্পোকেন ইংলিশ",
    titleEn: "Everyday Spoken English",
    sub: "দৈনন্দিন জীবনের ডায়লগ, ফ্লুয়েন্সি ও কথা বলার আত্মবিশ্বাস",
    icon: "chatbubbles-outline",
    gradient: ["#EFF6FF", "#DBEAFE"],
    iconBg: "#DBEAFE",
    iconColor: "#2563EB",
  },
  {
    id: "IELTS",
    badge: "Advanced • PRO 🎯",
    badgeColor: "#7C3AED",
    titleBn: "আইইএলটিএস ও ক্যারিয়ার",
    titleEn: "IELTS & Career Prep",
    sub: "ব্যান্ড ৭.৫+ স্কোর স্ট্র্যাটেজি, রিডিং-স্পিকিং ও প্রেজেন্টেশন",
    icon: "trophy-outline",
    gradient: ["#FAF5FF", "#EDE9FE"],
    iconBg: "#EDE9FE",
    iconColor: "#7C3AED",
  },
];

export default function WelcomeScreen() {
  const { width, height } = useWindowDimensions();
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedPath, setSelectedPath] = useState("KIDS");
  const flatListRef = useRef<FlatList>(null);

  const SLIDES_COUNT = 3;
  const isLast = activeIndex === SLIDES_COUNT - 1;

  const goToNext = () => {
    if (isLast) {
      router.replace({
        pathname: "/(auth)/register",
        params: { path: selectedPath },
      } as any);
    } else {
      const next = activeIndex + 1;
      flatListRef.current?.scrollToIndex({ index: next, animated: true });
      setActiveIndex(next);
    }
  };

  const handleSkip = () => {
    flatListRef.current?.scrollToIndex({ index: SLIDES_COUNT - 1, animated: true });
    setActiveIndex(SLIDES_COUNT - 1);
  };

  return (
    <SafeAreaView style={styles.safe}>
      {/* Top Header Bar */}
      <View style={styles.topHeader}>
        <View style={styles.brandPill}>
          <LinearGradient
            colors={["#ECFDF5", "#D1FAE5"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.brandPillGradient}
          >
            <Ionicons name="sparkles" size={14} color="#059669" />
            <Text style={styles.brandPillText}>English Golpo • Kids & Teens</Text>
          </LinearGradient>
        </View>

        {!isLast ? (
          <TouchableOpacity style={styles.skipBtn} onPress={handleSkip} activeOpacity={0.7}>
            <Text style={styles.skipText}>Skip</Text>
            <Ionicons name="chevron-forward" size={14} color="#6B7280" />
          </TouchableOpacity>
        ) : (
          <View style={styles.emptyHeaderRight} />
        )}
      </View>

      {/* Main Carousel Slides */}
      <FlatList
        ref={flatListRef}
        data={[0, 1, 2]}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        scrollEnabled={false}
        keyExtractor={(item) => item.toString()}
        renderItem={({ item: index }) => (
          <View style={[styles.slideContainer, { width }]}>
            <ScrollView
              contentContainerStyle={styles.scrollContent}
              showsVerticalScrollIndicator={false}
            >
              {/* SLIDE 1: Story-Based Learning */}
              {index === 0 && (
                <View style={styles.slideBody}>
                  {/* Hero Visual Card with Image & Story Reader Mockup */}
                  <View style={styles.heroCardWrapper}>
                    <View style={styles.imageHeaderWrapper}>
                      <Image
                        source={STORIES_IMG}
                        style={styles.slideHeroImage}
                        contentFit="cover"
                        transition={400}
                      />
                      <LinearGradient
                        colors={["rgba(16, 185, 129, 0.2)", "rgba(5, 150, 105, 0.85)"]}
                        style={styles.imageGradientOverlay}
                      />
                      {/* Floating Badges on Image */}
                      <View style={[styles.floatingTag, { top: 12, left: 14 }]}>
                        <Text style={styles.floatingTagText}>✨ Phonics & Stories</Text>
                      </View>
                      <View style={[styles.floatingTag, { top: 12, right: 14 }]}>
                        <Text style={styles.floatingTagText}>⭐ +25 XP</Text>
                      </View>
                      <View style={styles.imageBottomTitleWrap}>
                        <Text style={styles.imageTitleTag}>📖 100+ Illustrated Stories</Text>
                      </View>
                    </View>

                    {/* Interactive Story Reader Snippet */}
                    <View style={styles.storySnippetCard}>
                      <View style={styles.storyHeader}>
                        <View style={styles.storyBadge}>
                          <Ionicons name="book" size={13} color="#059669" />
                          <Text style={styles.storyBadgeText}>Story 01 • The Friendly Bird</Text>
                        </View>
                        <View style={styles.audioWaveMini}>
                          <Ionicons name="volume-medium" size={16} color="#059669" />
                        </View>
                      </View>

                      <Text style={styles.storyText}>
                        "The little sparrow{" "}
                        <Text style={styles.highlightWord}>flew high</Text> above the green hills
                        and sang a joyful song."
                      </Text>

                      {/* Interactive Word Translation Bubble */}
                      <View style={styles.translationPopup}>
                        <View style={styles.transHeader}>
                          <Ionicons name="finger-print" size={13} color="#D97706" />
                          <Text style={styles.transTitle}>Tap-to-Translate:</Text>
                        </View>
                        <Text style={styles.transContent}>
                          <Text style={styles.transWord}>flew high</Text> ➔{" "}
                          <Text style={styles.transMeaning}>অনেক উঁচুতে উড়ল</Text>
                        </Text>
                      </View>
                    </View>
                  </View>

                  {/* Texts & Features */}
                  <View style={styles.textSection}>
                    <View style={styles.categoryBadge}>
                      <Text style={styles.categoryBadgeText}>STORY-DRIVEN LEARNING</Text>
                    </View>
                    <Text style={styles.slideTitle}>Learn English Through Stories</Text>
                    <Text style={styles.slideSubtitle}>
                      বাচ্চা ও তরুণদের জন্য গল্পের ছলে ইংরেজি শেখার সবচেয়ে আকর্ষণীয় এবং সহজ প্ল্যাটফর্ম!
                    </Text>

                    {/* Value Pill Chips */}
                    <View style={styles.pillContainer}>
                      <View style={styles.featurePill}>
                        <Ionicons name="checkmark-circle" size={14} color="#059669" />
                        <Text style={styles.featurePillText}>১০০+ আকর্ষণীয় গল্প</Text>
                      </View>
                      <View style={styles.featurePill}>
                        <Ionicons name="checkmark-circle" size={14} color="#059669" />
                        <Text style={styles.featurePillText}>শব্দে স্পর্শেই অর্থ</Text>
                      </View>
                      <View style={styles.featurePill}>
                        <Ionicons name="checkmark-circle" size={14} color="#059669" />
                        <Text style={styles.featurePillText}>সহজ উচ্চারণ ও ব্যাখ্যা</Text>
                      </View>
                    </View>
                  </View>
                </View>
              )}

              {/* SLIDE 2: Audio Narration & AI Pronunciation */}
              {index === 1 && (
                <View style={styles.slideBody}>
                  {/* Hero Visual Card with Image & Voice Coach Mockup */}
                  <View style={styles.heroCardWrapper}>
                    <View style={styles.imageHeaderWrapper}>
                      <Image
                        source={AUDIO_IMG}
                        style={styles.slideHeroImage}
                        contentFit="cover"
                        transition={400}
                      />
                      <LinearGradient
                        colors={["rgba(37, 99, 235, 0.2)", "rgba(29, 78, 216, 0.85)"]}
                        style={styles.imageGradientOverlay}
                      />
                      {/* Floating Accents */}
                      <View style={[styles.floatingTag, { top: 12, left: 14 }]}>
                        <Text style={styles.floatingTagText}>🎧 Studio Audio</Text>
                      </View>
                      <View style={[styles.floatingTag, { top: 12, right: 14 }]}>
                        <Text style={styles.floatingTagText}>🎙️ AI Speech</Text>
                      </View>
                      <View style={styles.imageBottomTitleWrap}>
                        <Text style={styles.imageTitleTag}>🗣️ Interactive Voice Practice</Text>
                      </View>
                    </View>

                    {/* Studio Voice Card */}
                    <View style={styles.voiceCard}>
                      <View style={styles.voiceCardTop}>
                        <View style={styles.micCircle}>
                          <Ionicons name="mic" size={22} color="#2563EB" />
                        </View>
                        <View style={styles.voiceStatusWrap}>
                          <Text style={styles.voiceStatusTitle}>AI Pronunciation Coach</Text>
                          <Text style={styles.voiceStatusSub}>Native British & US Accents</Text>
                        </View>
                      </View>

                      {/* Waveform Bars */}
                      <View style={styles.waveformContainer}>
                        {[16, 28, 44, 22, 48, 36, 40, 26, 46, 32, 18, 38, 24].map(
                          (heightVal, i) => (
                            <View
                              key={i}
                              style={[
                                styles.waveBar,
                                {
                                  height: heightVal,
                                  backgroundColor: i % 2 === 0 ? "#2563EB" : "#60A5FA",
                                },
                              ]}
                            />
                          )
                        )}
                      </View>

                      {/* Accuracy Score Feedback */}
                      <View style={styles.accuracyBanner}>
                        <View style={styles.accuracyLeft}>
                          <Ionicons name="sparkles" size={15} color="#D97706" />
                          <Text style={styles.accuracyScoreText}>Accuracy: 98%</Text>
                        </View>
                        <Text style={styles.accuracyPraise}>"Excellent Pronunciation!"</Text>
                      </View>
                    </View>
                  </View>

                  {/* Texts & Features */}
                  <View style={styles.textSection}>
                    <View style={[styles.categoryBadge, { backgroundColor: "#EFF6FF" }]}>
                      <Text style={[styles.categoryBadgeText, { color: "#2563EB" }]}>
                        LISTEN & SPEAK FLUENTLY
                      </Text>
                    </View>
                    <Text style={styles.slideTitle}>Smart Audio & Pronunciation</Text>
                    <Text style={styles.slideSubtitle}>
                      প্রতিটি বাক্যের অডিও শুনুন, শব্দার্থ জানুন স্পর্শেই এবং উচ্চারণ সংশোধন করুন এআই
                      দিয়ে।
                    </Text>

                    {/* Value Pill Chips */}
                    <View style={styles.pillContainer}>
                      <View style={styles.featurePill}>
                        <Ionicons name="checkmark-circle" size={14} color="#2563EB" />
                        <Text style={styles.featurePillText}>কথা বলার রিয়েল-টাইম টেস্ট</Text>
                      </View>
                      <View style={styles.featurePill}>
                        <Ionicons name="checkmark-circle" size={14} color="#2563EB" />
                        <Text style={styles.featurePillText}>সহজ স্লো-স্পিড অডিও</Text>
                      </View>
                      <View style={styles.featurePill}>
                        <Ionicons name="checkmark-circle" size={14} color="#2563EB" />
                        <Text style={styles.featurePillText}>আত্মবিশ্বাসী স্পিকিং</Text>
                      </View>
                    </View>
                  </View>
                </View>
              )}

              {/* SLIDE 3: Choose Learning Path */}
              {index === 2 && (
                <View style={styles.slideBody}>
                  {/* Top Image Banner on Slide 3 */}
                  <View style={styles.bannerWrapper}>
                    <Image
                      source={JOURNEY_IMG}
                      style={styles.bannerImage}
                      contentFit="cover"
                      transition={400}
                    />
                    <LinearGradient
                      colors={["rgba(0,0,0,0.1)", "rgba(17, 24, 39, 0.75)"]}
                      style={styles.imageGradientOverlay}
                    />
                    <View style={styles.bannerContent}>
                      <Text style={styles.bannerTitle}>🌟 Your English Goal</Text>
                      <Text style={styles.bannerSub}>
                        Personalized curriculum for kids, teens & spoken mastery
                      </Text>
                    </View>
                  </View>

                  {/* Slide Intro */}
                  <View style={styles.pathHeader}>
                    <View style={[styles.categoryBadge, { backgroundColor: "#FEF3C7" }]}>
                      <Text style={[styles.categoryBadgeText, { color: "#D97706" }]}>
                        🎯 PERSONALIZED JOURNEY
                      </Text>
                    </View>
                    <Text style={styles.slideTitleCompact}>Select Your Learning Path</Text>
                    <Text style={styles.slideSubtitleCompact}>
                      আপনার বা সন্তানের বয়স ও লক্ষ্য অনুযায়ী উপযুক্ত পথটি বেছে নিন:
                    </Text>
                  </View>

                  {/* Path Selection Cards */}
                  <View style={styles.pathsList}>
                    {PATHS.map((path) => {
                      const isSelected = selectedPath === path.id;
                      return (
                        <TouchableOpacity
                          key={path.id}
                          onPress={() => setSelectedPath(path.id)}
                          activeOpacity={0.85}
                          style={[
                            styles.pathCardNew,
                            isSelected && styles.pathCardNewSelected,
                          ]}
                        >
                          <LinearGradient
                            colors={isSelected ? path.gradient : ["#FFFFFF", "#F9FAFB"]}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                            style={styles.pathCardGradient}
                          >
                            <View style={styles.pathCardContent}>
                              {/* Left Icon */}
                              <View
                                style={[
                                  styles.pathIconBox,
                                  { backgroundColor: isSelected ? path.iconBg : "#F3F4F6" },
                                ]}
                              >
                                <Ionicons
                                  name={path.icon}
                                  size={24}
                                  color={isSelected ? path.iconColor : "#6B7280"}
                                />
                              </View>

                              {/* Middle Texts */}
                              <View style={styles.pathInfoWrap}>
                                <View style={styles.pathBadgeRow}>
                                  <View
                                    style={[
                                      styles.ageBadge,
                                      {
                                        backgroundColor: isSelected
                                          ? path.badgeColor + "20"
                                          : "#E5E7EB",
                                      },
                                    ]}
                                  >
                                    <Text
                                      style={[
                                        styles.ageBadgeText,
                                        { color: isSelected ? path.badgeColor : "#4B5563" },
                                      ]}
                                    >
                                      {path.badge}
                                    </Text>
                                  </View>
                                </View>

                                <Text
                                  style={[
                                    styles.pathMainTitle,
                                    isSelected && { color: "#111827" },
                                  ]}
                                >
                                  {path.titleBn}{" "}
                                  <Text style={styles.pathTitleEn}>({path.titleEn})</Text>
                                </Text>
                                <Text style={styles.pathSubText} numberOfLines={2}>
                                  {path.sub}
                                </Text>
                              </View>

                              {/* Right Radio Check */}
                              <View style={styles.pathRadioWrap}>
                                <View
                                  style={[
                                    styles.radioCircle,
                                    isSelected && styles.radioCircleActive,
                                  ]}
                                >
                                  {isSelected && (
                                    <Ionicons name="checkmark" size={14} color="#FFFFFF" />
                                  )}
                                </View>
                              </View>
                            </View>
                          </LinearGradient>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>
              )}
            </ScrollView>
          </View>
        )}
      />

      {/* Bottom Sticky Action Area */}
      <View style={styles.bottomSection}>
        {/* Dynamic Pagination Pill Dots */}
        <View style={styles.dotsRow}>
          {[0, 1, 2].map((i) => {
            const isActive = i === activeIndex;
            return (
              <View
                key={i}
                style={[
                  styles.dotPill,
                  isActive && styles.dotPillActive,
                ]}
              />
            );
          })}
        </View>

        {/* Primary CTA Button */}
        <GradientButton
          title={isLast ? "Get Started Free" : "Continue"}
          onPress={goToNext}
          rightIcon={
            <Ionicons
              name={isLast ? "rocket" : "arrow-forward"}
              size={18}
              color="#FFFFFF"
            />
          }
        />

        {/* Sign In Alternative Link */}
        <TouchableOpacity
          style={styles.signInLink}
          onPress={() => router.replace("/(auth)/login")}
          activeOpacity={0.7}
        >
          <Text style={styles.signInText}>
            Already have an account? <Text style={styles.signInBold}>Sign In</Text>
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#FAFAFA",
  },
  topHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: Platform.OS === "android" ? 10 : 6,
    paddingBottom: 8,
  },
  brandPill: {
    borderRadius: 20,
    overflow: "hidden",
  },
  brandPillGradient: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 6,
    borderWidth: 1,
    borderColor: "#A7F3D0",
  },
  brandPillText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#065F46",
    letterSpacing: 0.2,
  },
  skipBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: "#F3F4F6",
    gap: 2,
  },
  skipText: {
    color: "#4B5563",
    fontWeight: "700",
    fontSize: 13,
  },
  emptyHeaderRight: {
    width: 60,
  },
  slideContainer: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 4,
    paddingBottom: 24,
  },
  slideBody: {
    alignItems: "center",
    width: "100%",
  },
  heroCardWrapper: {
    width: "100%",
    borderRadius: 24,
    backgroundColor: "#FFFFFF",
    overflow: "hidden",
    shadowColor: "#059669",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 4,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    marginBottom: 16,
  },
  imageHeaderWrapper: {
    width: "100%",
    height: 150,
    position: "relative",
  },
  slideHeroImage: {
    width: "100%",
    height: "100%",
  },
  imageGradientOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  imageBottomTitleWrap: {
    position: "absolute",
    bottom: 10,
    left: 14,
  },
  imageTitleTag: {
    fontSize: 13,
    fontWeight: "800",
    color: "#FFFFFF",
    textShadowColor: "rgba(0,0,0,0.6)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  bannerWrapper: {
    width: "100%",
    height: 100,
    borderRadius: 20,
    overflow: "hidden",
    position: "relative",
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  bannerImage: {
    width: "100%",
    height: "100%",
  },
  bannerContent: {
    position: "absolute",
    bottom: 12,
    left: 16,
    right: 16,
  },
  bannerTitle: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800",
    textShadowColor: "rgba(0,0,0,0.6)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  bannerSub: {
    color: "#E5E7EB",
    fontSize: 11,
    fontWeight: "500",
    marginTop: 2,
  },
  floatingTag: {
    position: "absolute",
    backgroundColor: "rgba(255, 255, 255, 0.94)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 2,
    zIndex: 2,
  },
  floatingTagText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#065F46",
  },
  storySnippetCard: {
    padding: 14,
  },
  storyHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  storyBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ECFDF5",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 5,
  },
  storyBadgeText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#059669",
  },
  audioWaveMini: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: "#ECFDF5",
    alignItems: "center",
    justifyContent: "center",
  },
  storyText: {
    fontSize: 14,
    fontWeight: "500",
    color: "#1F2937",
    lineHeight: 20,
    marginBottom: 10,
  },
  highlightWord: {
    color: "#059669",
    fontWeight: "800",
    backgroundColor: "#D1FAE5",
  },
  translationPopup: {
    backgroundColor: "#FEF3C7",
    borderRadius: 10,
    padding: 8,
    borderLeftWidth: 3,
    borderLeftColor: "#F59E0B",
  },
  transHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginBottom: 2,
  },
  transTitle: {
    fontSize: 10,
    fontWeight: "700",
    color: "#92400E",
  },
  transContent: {
    fontSize: 12,
    color: "#78350F",
  },
  transWord: {
    fontWeight: "700",
  },
  transMeaning: {
    fontWeight: "700",
    color: "#B45309",
  },
  voiceCard: {
    padding: 14,
  },
  voiceCardTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 10,
  },
  micCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#EFF6FF",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#BFDBFE",
  },
  voiceStatusWrap: {
    flex: 1,
  },
  voiceStatusTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: "#1E3A8A",
  },
  voiceStatusSub: {
    fontSize: 10,
    color: "#6B7280",
    marginTop: 1,
  },
  waveformContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    height: 50,
    backgroundColor: "#F8FAFC",
    borderRadius: 10,
    paddingHorizontal: 10,
    marginBottom: 10,
  },
  waveBar: {
    width: 5,
    borderRadius: 2.5,
  },
  accuracyBanner: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#FFFBEB",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#FDE68A",
  },
  accuracyLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  accuracyScoreText: {
    fontSize: 11,
    fontWeight: "800",
    color: "#B45309",
  },
  accuracyPraise: {
    fontSize: 10,
    fontWeight: "600",
    color: "#78350F",
  },
  textSection: {
    alignItems: "center",
    width: "100%",
    paddingHorizontal: 6,
  },
  categoryBadge: {
    backgroundColor: "#ECFDF5",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    marginBottom: 6,
  },
  categoryBadgeText: {
    fontSize: 11,
    fontWeight: "800",
    color: "#059669",
    letterSpacing: 0.5,
  },
  slideTitle: {
    fontSize: 21,
    fontWeight: "800",
    color: "#111827",
    textAlign: "center",
    marginBottom: 6,
    letterSpacing: -0.3,
  },
  slideSubtitle: {
    fontSize: 13,
    color: "#4B5563",
    textAlign: "center",
    lineHeight: 19,
    marginBottom: 14,
    paddingHorizontal: 8,
  },
  pillContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 8,
  },
  featurePill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 18,
    gap: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 2,
    elevation: 1,
  },
  featurePillText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#374151",
  },
  pathHeader: {
    alignItems: "center",
    width: "100%",
    marginBottom: 10,
  },
  slideTitleCompact: {
    fontSize: 20,
    fontWeight: "800",
    color: "#111827",
    textAlign: "center",
    marginTop: 2,
    marginBottom: 2,
  },
  slideSubtitleCompact: {
    fontSize: 12,
    color: "#4B5563",
    textAlign: "center",
    lineHeight: 18,
    paddingHorizontal: 8,
  },
  pathsList: {
    width: "100%",
    gap: 9,
  },
  pathCardNew: {
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: "#E5E7EB",
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  pathCardNewSelected: {
    borderColor: "#10B981",
    shadowColor: "#059669",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.16,
    shadowRadius: 8,
    elevation: 3,
  },
  pathCardGradient: {
    padding: 10,
  },
  pathCardContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  pathIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  pathInfoWrap: {
    flex: 1,
    justifyContent: "center",
  },
  pathBadgeRow: {
    flexDirection: "row",
    marginBottom: 2,
  },
  ageBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  ageBadgeText: {
    fontSize: 9.5,
    fontWeight: "800",
    letterSpacing: 0.2,
  },
  pathMainTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#1F2937",
  },
  pathTitleEn: {
    fontSize: 11.5,
    fontWeight: "500",
    color: "#6B7280",
  },
  pathSubText: {
    fontSize: 10.5,
    color: "#4B5563",
    marginTop: 2,
    lineHeight: 14,
  },
  pathRadioWrap: {
    marginLeft: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  radioCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#D1D5DB",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
  },
  radioCircleActive: {
    backgroundColor: "#10B981",
    borderColor: "#10B981",
  },
  bottomSection: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: Platform.OS === "android" ? 14 : 8,
    backgroundColor: "#FAFAFA",
    borderTopWidth: 1,
    borderTopColor: "#F3F4F6",
    gap: 8,
  },
  dotsRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
    marginBottom: 2,
  },
  dotPill: {
    width: 8,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#E5E7EB",
  },
  dotPillActive: {
    width: 24,
    backgroundColor: "#10B981",
  },
  signInLink: {
    alignItems: "center",
    paddingVertical: 2,
  },
  signInText: {
    color: "#6B7280",
    fontSize: 13,
  },
  signInBold: {
    color: "#059669",
    fontWeight: "700",
  },
});

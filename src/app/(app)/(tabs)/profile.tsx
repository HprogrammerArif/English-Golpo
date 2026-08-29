import React from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  StyleSheet,
  Share,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { logout, selectCurrentUser } from "@/redux/features/auth/authSlice";
import { useGetStreakQuery } from "@/redux/api/gamificationApi";
import { useGetLearnedWordsQuery } from "@/redux/api/progressApi";

const PATH_CONFIG: Record<
  string,
  { label: string; tagBn: string; icon: keyof typeof Ionicons.glyphMap }
> = {
  KIDS: { label: "Kids English", tagBn: "বাচ্চাদের গল্প ও ছড়া", icon: "happy-outline" },
  TEEN: { label: "Teens & Academic", tagBn: "টিনএজ ও ব্যাকরণ", icon: "school-outline" },
  SPOKEN: { label: "Spoken English", tagBn: "দৈনন্দিন কথা বলা", icon: "chatbubbles-outline" },
  JOB: { label: "Job English", tagBn: "চাকরির ইংরেজি", icon: "briefcase-outline" },
  IELTS: { label: "IELTS Prep", tagBn: "আইইএলটিএস প্রস্তুতি", icon: "trophy-outline" },
  ADMISSION: { label: "Admission English", tagBn: "বিশ্ববিদ্যালয় ভর্তি", icon: "book-outline" },
  VOCAB: { label: "Vocabulary Mastery", tagBn: "শব্দ ভান্ডার", icon: "ribbon-outline" },
};

const BADGES = [
  { id: "first_story", title: "First Story", emoji: "🚀", unlocked: true, desc: "১টি গল্প সম্পন্ন" },
  { id: "streak_3", title: "3-Day Streak", emoji: "🔥", unlocked: true, desc: "৩ দিন ধারাবাহিক" },
  { id: "voice_pro", title: "Speech Star", emoji: "🎙️", unlocked: true, desc: "AI ভয়েসে ৯০%+" },
  { id: "vocab_50", title: "Word Master", emoji: "🧠", unlocked: false, desc: "৫০টি শব্দ (৩৪/৫০)" },
  { id: "champion", title: "Top 3 Rank", emoji: "👑", unlocked: false, desc: "লিগ টপ ৩ স্থান" },
];

interface MenuItemProps {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  sublabel?: string;
  onPress: () => void;
  iconBg?: string;
  iconColor?: string;
  badge?: string;
  danger?: boolean;
}

function MenuItem({
  icon,
  label,
  sublabel,
  onPress,
  iconBg = "#F1F5F9",
  iconColor = "#334155",
  badge,
  danger,
}: MenuItemProps) {
  return (
    <TouchableOpacity
      style={styles.menuItem}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={[styles.menuIcon, { backgroundColor: danger ? "#FEF2F2" : iconBg }]}>
        <Ionicons name={icon} size={18} color={danger ? "#EF4444" : iconColor} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.menuLabel, danger && { color: "#EF4444" }]}>{label}</Text>
        {sublabel && <Text style={styles.menuSub}>{sublabel}</Text>}
      </View>
      {badge && (
        <View style={styles.menuBadgePill}>
          <Text style={styles.menuBadgeText}>{badge}</Text>
        </View>
      )}
      <Ionicons name="chevron-forward" size={16} color="#CBD5E1" />
    </TouchableOpacity>
  );
}

export default function ProfileScreen() {
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectCurrentUser);
  const { data: streakData } = useGetStreakQuery();
  const { data: learnedWordsData } = useGetLearnedWordsQuery();

  const handleLogout = () => {
    Alert.alert("সাইন আউট", "আপনি কি আপনার অ্যাকাউন্ট থেকে সাইন আউট করতে চান?", [
      { text: "না", style: "cancel" },
      {
        text: "হ্যাঁ, সাইন আউট",
        style: "destructive",
        onPress: () => {
          dispatch(logout());
          router.replace("/(auth)/login");
        },
      },
    ]);
  };

  const handleShareApp = async () => {
    try {
      await Share.share({
        message: "English Golpo অ্যাপে গল্প পড়ে ও শুনে সহজে ইংরেজি শিখুন! ডাউনলোড লিংক: https://englishgolpo.com",
      });
    } catch (err) {
      console.error(err);
    }
  };

  const name = user?.name || "Learner";
  const initials = name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .substring(0, 2)
    .toUpperCase() || "L";
  const isPremium = user?.role === "PREMIUM";
  const pathKey = (user?.learningPath || "KIDS").toUpperCase();
  const pathCfg = PATH_CONFIG[pathKey] || PATH_CONFIG.KIDS;
  const streak = streakData?.currentStreak || 1;
  const xpTotal = user?.xpTotal || 0;
  const gems = user?.gems || 45;
  const learnedCount = Array.isArray(learnedWordsData) ? learnedWordsData.length : 18;

  // Level computation
  const userLevel = Math.max(1, Math.floor(xpTotal / 100) + 1);
  const currentLevelXp = xpTotal % 100;
  const nextLevelXp = 100;
  const levelProgressPct = Math.min(100, Math.round((currentLevelXp / nextLevelXp) * 100));

  const STATS_DATA = [
    {
      id: "streak",
      emoji: "🔥",
      value: `${streak} Days`,
      title: "Daily Streak",
      sub: "ধারাবাহিক অনুশীলন",
      bg: "#FFFBEB",
      border: "#FDE68A",
      valColor: "#B45309",
    },
    {
      id: "xp",
      emoji: "⚡",
      value: `${xpTotal} XP`,
      title: "Total Points",
      sub: "মোট অর্জিত পয়েন্ট",
      bg: "#ECFDF5",
      border: "#A7F3D0",
      valColor: "#047857",
    },
    {
      id: "gems",
      emoji: "💎",
      value: `${gems} Gems`,
      title: "Gems Balance",
      sub: "পাথর ব্যালেন্স",
      bg: "#EFF6FF",
      border: "#BFDBFE",
      valColor: "#1D4ED8",
    },
    {
      id: "words",
      emoji: "📚",
      value: `${learnedCount} Words`,
      title: "Words Mastered",
      sub: "আয়ত্ত করা শব্দ",
      bg: "#FAF5FF",
      border: "#E9D5FF",
      valColor: "#7C3AED",
    },
    {
      id: "stories",
      emoji: "📖",
      value: "12 Stories",
      title: "Stories Read",
      sub: "পড়া গল্পসমূহ",
      bg: "#FFF1F2",
      border: "#FECDD3",
      valColor: "#E11D48",
    },
  ];

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {/* ── 1. Hero Identity & Level Progression ────────────── */}
        <LinearGradient
          colors={["#064E3B", "#065F46", "#047857"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.heroCard}
        >
          <View style={styles.heroTopRow}>
            {/* Avatar */}
            <View style={styles.avatarContainer}>
              <LinearGradient
                colors={["#10B981", "#059669"]}
                style={styles.avatarInner}
              >
                <Text style={styles.avatarInitials}>{initials}</Text>
              </LinearGradient>
              <View style={styles.avatarLevelBadge}>
                <Text style={styles.avatarLevelText}>Lv.{userLevel}</Text>
              </View>
            </View>

            {/* Name + Sub info */}
            <View style={styles.identityTextWrap}>
              <View style={styles.nameBadgeRow}>
                <Text style={styles.userName} numberOfLines={1}>
                  {name}
                </Text>
                {isPremium ? (
                  <View style={styles.premiumPill}>
                    <Text style={styles.premiumPillText}>👑 VIP</Text>
                  </View>
                ) : (
                  <View style={styles.freePill}>
                    <Text style={styles.freePillText}>Free</Text>
                  </View>
                )}
              </View>
              <Text style={styles.userSub}>
                {user?.phone || user?.email || "English Golpo Student"}
              </Text>
            </View>

            {/* Notification Bell */}
            <TouchableOpacity
              style={styles.notifCircle}
              onPress={() => router.push("/(app)/notifications" as any)}
              activeOpacity={0.7}
            >
              <Ionicons name="notifications-outline" size={17} color="#FFFFFF" />
            </TouchableOpacity>
          </View>

          {/* Level Progress Bar */}
          <View style={styles.levelBarWrap}>
            <View style={styles.levelBarHeader}>
              <Text style={styles.levelBarLabel}>Level {userLevel} Scholar</Text>
              <Text style={styles.levelBarXp}>
                {currentLevelXp}/{nextLevelXp} XP to Lv.{userLevel + 1}
              </Text>
            </View>
            <View style={styles.levelBarTrack}>
              <LinearGradient
                colors={["#F59E0B", "#10B981"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={[styles.levelBarFill, { width: `${Math.max(12, levelProgressPct)}%` }]}
              />
            </View>
          </View>
        </LinearGradient>

        {/* ── 2. Moveable / Swipeable Stats Carousel ──────────── */}
        <View style={styles.sectionWrap}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>⚡ Learning Stats</Text>
            <Text style={styles.scrollHintText}>Swipe ➔</Text>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.statsScroll}
          >
            {STATS_DATA.map((stat) => (
              <View
                key={stat.id}
                style={[
                  styles.statCardMoveable,
                  { backgroundColor: stat.bg, borderColor: stat.border },
                ]}
              >
                <View style={styles.statCardHeader}>
                  <View style={styles.statIconBox}>
                    <Text style={styles.statEmoji}>{stat.emoji}</Text>
                  </View>
                  <Text style={[styles.statVal, { color: stat.valColor }]}>
                    {stat.value}
                  </Text>
                </View>
                <Text style={styles.statTitle}>{stat.title}</Text>
                <Text style={styles.statSubtitle} numberOfLines={1}>
                  {stat.sub}
                </Text>
              </View>
            ))}
          </ScrollView>
        </View>

        {/* ── 3. Trophy Room: Badges Showcase ─────────────────── */}
        <View style={styles.sectionWrap}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>🏆 Badges & Achievements</Text>
            <View style={styles.badgePill}>
              <Text style={styles.badgePillText}>3/5 Unlocked</Text>
            </View>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.badgesScroll}
          >
            {BADGES.map((badge) => (
              <View
                key={badge.id}
                style={[
                  styles.badgeCard,
                  !badge.unlocked && styles.badgeCardLocked,
                ]}
              >
                <View
                  style={[
                    styles.badgeIconCircle,
                    badge.unlocked ? styles.badgeIconUnlocked : styles.badgeIconLockedCircle,
                  ]}
                >
                  <Text style={styles.badgeEmoji}>{badge.emoji}</Text>
                  {!badge.unlocked && (
                    <View style={styles.lockBadge}>
                      <Ionicons name="lock-closed" size={10} color="#FFFFFF" />
                    </View>
                  )}
                </View>
                <Text style={styles.badgeName} numberOfLines={1}>
                  {badge.title}
                </Text>
                <Text style={styles.badgeDesc} numberOfLines={1}>
                  {badge.desc}
                </Text>
              </View>
            ))}
          </ScrollView>
        </View>

        {/* ── 4. Active Track & League Row ────────────────────── */}
        <View style={styles.trackLeagueRow}>
          {/* Active Track */}
          <TouchableOpacity
            style={styles.halfCard}
            onPress={() => router.push("/(app)/paths" as any)}
            activeOpacity={0.85}
          >
            <View style={[styles.halfCardIcon, { backgroundColor: "#ECFDF5" }]}>
              <Ionicons name={pathCfg.icon} size={18} color="#059669" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.halfCardTag}>ACTIVE TRACK</Text>
              <Text style={styles.halfCardTitle} numberOfLines={1}>
                {pathCfg.label}
              </Text>
            </View>
            <Ionicons name="swap-horizontal" size={15} color="#059669" />
          </TouchableOpacity>

          {/* Leaderboard */}
          <TouchableOpacity
            style={[styles.halfCard, { backgroundColor: "#1E1B4B", borderColor: "#312E81" }]}
            onPress={() => router.push("/(app)/(tabs)/leaderboard" as any)}
            activeOpacity={0.85}
          >
            <View style={[styles.halfCardIcon, { backgroundColor: "rgba(255,255,255,0.15)" }]}>
              <Text style={{ fontSize: 16 }}>🏆</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.halfCardTag, { color: "#FDE68A" }]}>LEAGUE</Text>
              <Text style={[styles.halfCardTitle, { color: "#FFFFFF" }]} numberOfLines={1}>
                Diamond • #4
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={15} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        {/* ── 5. Tools & Family Hub ───────────────────────────── */}
        <View style={styles.sectionWrap}>
          <Text style={styles.menuHeaderTitle}>📚 Learning & Tools</Text>
          <View style={styles.menuCard}>
            <MenuItem
              icon="extension-puzzle-outline"
              label="Brain Games"
              sublabel="সুডোকু খেলুন এবং জেমস জিতুন"
              onPress={() => router.push("/(app)/games" as any)}
              iconBg="#EFF6FF"
              iconColor="#2563EB"
            />
            <View style={styles.divider} />
            <MenuItem
              icon="download-outline"
              label="Offline Downloads"
              sublabel="ইন্টারনেট ছাড়া গল্প শুনুন"
              onPress={() => router.push("/(app)/stories/download-manager" as any)}
              iconBg="#ECFDF5"
              iconColor="#059669"
            />
            <View style={styles.divider} />
            <MenuItem
              icon="people-outline"
              label="Parental Dashboard"
              sublabel="পড়াশোনার সময় ও অগ্রগতি নিয়ন্ত্রণ"
              onPress={() => router.push("/(app)/parents/dashboard" as any)}
              iconBg="#FFF7ED"
              iconColor="#EA580C"
            />
            <View style={styles.divider} />
            <MenuItem
              icon="mic-outline"
              label="Voice Contributor"
              sublabel="গল্পের ভয়েস দিন ও আয় করুন"
              onPress={() => router.push("/(app)/settings/contribute" as any)}
              iconBg="#FAF5FF"
              iconColor="#7C3AED"
            />
          </View>
        </View>

        {/* ── 6. Account & Growth ─────────────────────────────── */}
        <View style={styles.sectionWrap}>
          <Text style={styles.menuHeaderTitle}>⭐ Account & Support</Text>
          <View style={styles.menuCard}>
            <MenuItem
              icon="ribbon-outline"
              label="Go Premium VIP"
              sublabel="সব গল্প ও ফিচারে আনলিমিটেড অ্যাক্সেস"
              onPress={() => router.push("/(app)/subscription/paywall" as any)}
              iconBg="#FEFCE8"
              iconColor="#D97706"
              badge="VIP"
            />
            <View style={styles.divider} />
            <MenuItem
              icon="gift-outline"
              label="Invite & Earn"
              sublabel="বন্ধুকে রেফার করে বোনাস জিতুন"
              onPress={() => router.push("/(app)/growth/refer" as any)}
              iconBg="#FDF2F8"
              iconColor="#DB2777"
            />
            <View style={styles.divider} />
            <MenuItem
              icon="share-social-outline"
              label="Share App"
              sublabel="বন্ধুদের সাথে অ্যাপটি শেয়ার করুন"
              onPress={handleShareApp}
              iconBg="#EFF6FF"
              iconColor="#3B82F6"
            />
            <View style={styles.divider} />
            <MenuItem
              icon="log-out-outline"
              label="Sign Out"
              sublabel="অ্যাকাউন্ট থেকে লগআউট করুন"
              onPress={handleLogout}
              danger
            />
          </View>
        </View>

        <Text style={styles.versionText}>
          English Golpo • Version 1.0.0
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  scroll: {
    paddingBottom: 36,
  },

  /* Hero */
  heroCard: {
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 12,
    borderRadius: 22,
    padding: 16,
    shadowColor: "#047857",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 8,
    elevation: 3,
  },
  heroTopRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 14,
  },
  avatarContainer: {
    position: "relative",
    marginRight: 12,
  },
  avatarInner: {
    width: 54,
    height: 54,
    borderRadius: 27,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#FFFFFF",
  },
  avatarInitials: {
    fontSize: 20,
    fontWeight: "900",
    color: "#FFFFFF",
  },
  avatarLevelBadge: {
    position: "absolute",
    bottom: -2,
    right: -2,
    backgroundColor: "#F59E0B",
    borderRadius: 6,
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderWidth: 1.5,
    borderColor: "#FFFFFF",
  },
  avatarLevelText: {
    fontSize: 8.5,
    fontWeight: "900",
    color: "#FFFFFF",
  },
  identityTextWrap: {
    flex: 1,
  },
  nameBadgeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  userName: {
    fontSize: 17,
    fontWeight: "900",
    color: "#FFFFFF",
    letterSpacing: -0.3,
  },
  premiumPill: {
    backgroundColor: "#FEF3C7",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  premiumPillText: {
    fontSize: 9,
    fontWeight: "800",
    color: "#B45309",
  },
  freePill: {
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  freePillText: {
    fontSize: 9,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  userSub: {
    fontSize: 11.5,
    color: "#D1FAE5",
    fontWeight: "500",
    marginTop: 2,
  },
  notifCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(255, 255, 255, 0.18)",
    alignItems: "center",
    justifyContent: "center",
  },
  levelBarWrap: {
    backgroundColor: "rgba(0, 0, 0, 0.2)",
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  levelBarHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 5,
  },
  levelBarLabel: {
    fontSize: 10.5,
    fontWeight: "800",
    color: "#FFFFFF",
  },
  levelBarXp: {
    fontSize: 10,
    fontWeight: "700",
    color: "#A7F3D0",
  },
  levelBarTrack: {
    height: 6,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    borderRadius: 3,
    overflow: "hidden",
  },
  levelBarFill: {
    height: "100%",
    borderRadius: 3,
  },

  /* Sections */
  sectionWrap: {
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  sectionHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: "#0F172A",
    letterSpacing: -0.2,
  },
  scrollHintText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#059669",
  },
  badgePill: {
    backgroundColor: "#ECFDF5",
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  badgePillText: {
    fontSize: 10,
    fontWeight: "800",
    color: "#059669",
  },

  /* Moveable / Swipeable Stats Carousel */
  statsScroll: {
    gap: 10,
    paddingVertical: 2,
  },
  statCardMoveable: {
    width: 128,
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 3,
    elevation: 1,
  },
  statCardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  statIconBox: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: "rgba(255, 255, 255, 0.7)",
    alignItems: "center",
    justifyContent: "center",
  },
  statEmoji: {
    fontSize: 15,
  },
  statVal: {
    fontSize: 14,
    fontWeight: "900",
  },
  statTitle: {
    fontSize: 11.5,
    fontWeight: "800",
    color: "#0F172A",
  },
  statSubtitle: {
    fontSize: 9.5,
    color: "#64748B",
    marginTop: 1,
  },

  /* Badges Carousel */
  badgesScroll: {
    gap: 8,
    paddingVertical: 1,
  },
  badgeCard: {
    width: 106,
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 10,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  badgeCardLocked: {
    backgroundColor: "#F8FAFC",
    opacity: 0.75,
  },
  badgeIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 6,
    position: "relative",
  },
  badgeIconUnlocked: {
    backgroundColor: "#FEF3C7",
    borderWidth: 1.5,
    borderColor: "#FDE68A",
  },
  badgeIconLockedCircle: {
    backgroundColor: "#E2E8F0",
  },
  badgeEmoji: {
    fontSize: 17,
  },
  lockBadge: {
    position: "absolute",
    bottom: -2,
    right: -2,
    backgroundColor: "#64748B",
    borderRadius: 5,
    padding: 2,
  },
  badgeName: {
    fontSize: 10.5,
    fontWeight: "800",
    color: "#0F172A",
    textAlign: "center",
  },
  badgeDesc: {
    fontSize: 8.5,
    color: "#64748B",
    textAlign: "center",
    marginTop: 1,
  },

  /* Track + League Dual Row */
  trackLeagueRow: {
    flexDirection: "row",
    paddingHorizontal: 16,
    gap: 8,
    marginBottom: 12,
  },
  halfCard: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 10,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    gap: 8,
  },
  halfCardIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  halfCardTag: {
    fontSize: 8.5,
    fontWeight: "800",
    color: "#059669",
    letterSpacing: 0.3,
  },
  halfCardTitle: {
    fontSize: 12,
    fontWeight: "800",
    color: "#0F172A",
  },

  /* Menu Groups */
  menuHeaderTitle: {
    fontSize: 12.5,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 6,
    marginLeft: 2,
  },
  menuCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.02,
    shadowRadius: 3,
    elevation: 1,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 10,
  },
  menuIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  menuLabel: {
    fontSize: 12.5,
    fontWeight: "700",
    color: "#0F172A",
  },
  menuSub: {
    fontSize: 10,
    color: "#64748B",
    marginTop: 1,
  },
  menuBadgePill: {
    backgroundColor: "#FEF3C7",
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 5,
  },
  menuBadgeText: {
    fontSize: 8.5,
    fontWeight: "900",
    color: "#B45309",
  },
  divider: {
    height: 1,
    backgroundColor: "#F1F5F9",
    marginLeft: 54,
  },
  versionText: {
    textAlign: "center",
    fontSize: 10.5,
    color: "#94A3B8",
    fontWeight: "600",
    marginTop: 10,
  },
});

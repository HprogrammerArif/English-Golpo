import { Tabs } from "expo-router";
import { Platform, StyleSheet } from "react-native";
import { TabBarIcon } from "@/components/TabBarIcon";

/**
 * Tab Navigator — 5 tabs: Home, Stories, Practice, Videos, Profile
 */
export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarHideOnKeyboard: true,
        tabBarStyle: styles.tabBar,
        tabBarItemStyle: styles.tabItem,
      }}
    >
      {/* 1. Home */}
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          tabBarIcon: ({ focused }) => (
            <TabBarIcon
              focused={focused}
              iconName="home-outline"
              iconNameFocused="home"
              label="Home"
            />
          ),
        }}
      />

      {/* 2. Stories Library */}
      <Tabs.Screen
        name="explore"
        options={{
          title: "Stories",
          tabBarIcon: ({ focused }) => (
            <TabBarIcon
              focused={focused}
              iconName="book-outline"
              iconNameFocused="book"
              label="Stories"
            />
          ),
        }}
      />

      {/* 3. AI Practice Hub (Center Focus) */}
      <Tabs.Screen
        name="practice"
        options={{
          title: "Practice",
          tabBarIcon: ({ focused }) => (
            <TabBarIcon
              focused={focused}
              iconName="flash-outline"
              iconNameFocused="flash"
              label="Practice"
            />
          ),
        }}
      />

      {/* 4. Videos */}
      <Tabs.Screen
        name="video"
        options={{
          title: "Videos",
          tabBarIcon: ({ focused }) => (
            <TabBarIcon
              focused={focused}
              iconName="play-circle-outline"
              iconNameFocused="play-circle"
              label="Videos"
            />
          ),
        }}
      />

      {/* Leaderboard (Accessible from Home / Profile) */}
      <Tabs.Screen
        name="leaderboard"
        options={{ href: null }}
      />

      {/* 5. Profile */}
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ focused }) => (
            <TabBarIcon
              focused={focused}
              iconName="person-outline"
              iconNameFocused="person"
              label="Profile"
            />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    height: Platform.OS === "ios" ? 90 : 72,
    paddingBottom: Platform.OS === "ios" ? 18 : 6,
    paddingTop: 6,
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    position: "relative",
    shadowColor: "#059669",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 12,
  },
  tabItem: {
    padding: 0,
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
});

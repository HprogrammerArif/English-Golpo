import { baseApi } from "./baseApi";

export interface StreakData {
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string | null;
  activityCalendar: string[]; // ISO date strings of active days
}

export interface LeaderboardUser {
  id: string;
  name: string;
  avatarUrl: string | null;
  xpEarned: number;
  isCurrentUser: boolean;
}

export interface LeaderboardResponse {
  league: string;
  weekStarting: string;
  leaderboard: LeaderboardUser[];
}

export interface DailyGoalResponse {
  earned: number;
  target: number;
  completed: boolean;
}

export type GameRewardSource = "SUDOKU_EASY" | "SUDOKU_MEDIUM" | "SUDOKU_HARD";

export const gamificationApi = baseApi.injectEndpoints({
  overrideExisting: true,
  endpoints: (builder) => ({
    addGems: builder.mutation<{ gemsAdded: number; gemsTotal: number }, GameRewardSource>({
      query: (source) => ({
        url: "/gamification/gems/add",
        method: "POST",
        body: { source },
      }),
      invalidatesTags: ["User"],
    }),
    getStreak: builder.query<StreakData, void>({
      query: () => "/gamification/streak",
      providesTags: ["User"],
    }),
    getDailyGoal: builder.query<DailyGoalResponse, void>({
      query: () => "/gamification/daily-goal",
      providesTags: ["User"],
    }),
    getLeaderboard: builder.query<LeaderboardResponse, void>({
      query: () => "/gamification/leaderboard",
      providesTags: ["Leaderboard"],
    }),
  }),
});

export const {
  useAddGemsMutation,
  useGetStreakQuery,
  useGetDailyGoalQuery,
  useGetLeaderboardQuery,
} = gamificationApi;

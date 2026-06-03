export type SubscriptionStatus = "active" | "trialing" | "past_due" | "free";
export type LeagueName = "Bronze" | "Silver" | "Gold" | "Diamond";

export type Profile = {
  user_id: string;
  display_name: string;
  current_xp: number;
  level: number;
  current_streak: number;
  highest_streak: number;
  last_active_date: string | null;
  streak_freezes_count: number;
  current_league: LeagueName;
};

export type FocusLog = {
  id: string;
  user_id: string;
  task_name: string;
  category: string;
  duration_minutes: number;
  completed_at: string;
};

export type LeagueBot = {
  id: string;
  name: string;
  weeklyXp: number;
  temperament: "steady" | "sprinter" | "closer";
};

export type SubscriptionUser = {
  id: string;
  email: string;
  stripe_customer_id: string | null;
  subscription_status: SubscriptionStatus;
};

import { Flame, Shield, Trophy } from "lucide-react";
import { AppShell } from "@/components/ui/app-shell";
import { AchievementsStrip } from "@/components/dashboard/enhancements/achievements-strip";
import { DailyQuests } from "@/components/dashboard/enhancements/daily-quests";
import { WeeklyGoalCard } from "@/components/dashboard/enhancements/weekly-goal";
import { FocusTimer } from "@/components/dashboard/focus-timer";
import { StatCard } from "@/components/dashboard/stat-card";
import { XpProgress } from "@/components/dashboard/xp-progress";
import { evaluateAchievements } from "@/lib/gamification/achievements";
import { buildDailyQuests, weeklyGoalProgress } from "@/lib/gamification/quests";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { FocusLog, Profile } from "@/types/database";

const fallbackProfile: Profile = {
  user_id: "demo",
  display_name: "Builder",
  current_xp: 240,
  level: 2,
  current_streak: 7,
  highest_streak: 9,
  last_active_date: null,
  streak_freezes_count: 1,
  current_league: "Silver"
};

export default async function DashboardPage() {
  const supabase = createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = user
    ? await supabase.from("profiles").select("*").eq("user_id", user.id).single()
    : { data: null };
  const { data: logs } = user
    ? await supabase.from("focus_logs").select("*").eq("user_id", user.id).gte("completed_at", new Date(Date.now() - 1000 * 60 * 60 * 24 * 30).toISOString())
    : { data: [] };
  const activeProfile = (profile ?? fallbackProfile) as Profile;
  const focusLogs = (logs ?? []) as FocusLog[];
  const quests = buildDailyQuests(focusLogs);
  const achievements = evaluateAchievements(activeProfile, focusLogs);
  const weeklyGoal = weeklyGoalProgress(focusLogs);

  return (
    <AppShell>
      <div className="grid gap-6">
        <div className="grid gap-6 xl:grid-cols-[1fr_22rem]">
          <div>
            <div className="mb-6">
              <p className="font-black uppercase text-slate-500">Focus hub</p>
              <h1 className="text-4xl font-black text-ink">Lock in your streak</h1>
            </div>
            <FocusTimer />
          </div>
          <div className="grid content-start gap-5">
            <StatCard title="Active streak" value={`${activeProfile.current_streak} days`} icon={Flame} tone="orange" pulse />
            <XpProgress currentXp={activeProfile.current_xp} />
            <StatCard title="League badge" value={activeProfile.current_league} icon={Trophy} tone="blue" />
            <StatCard title="Streak freezes" value={`${activeProfile.streak_freezes_count} ready`} icon={Shield} tone="green" />
          </div>
        </div>
        <div className="grid gap-6 xl:grid-cols-[1fr_22rem]">
          <AchievementsStrip achievements={achievements} />
          <div className="grid gap-6">
            <WeeklyGoalCard goal={weeklyGoal} />
            <DailyQuests quests={quests} />
          </div>
        </div>
      </div>
    </AppShell>
  );
}

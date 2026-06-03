import { formatISO, startOfWeek } from "date-fns";
import { AppShell } from "@/components/ui/app-shell";
import { LeagueTable } from "@/components/leaderboard/league-table";
import { buildLeaderboardRows, generateLeagueBots, incrementBotScores } from "@/lib/gamification/leaderboard";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function LeaderboardPage() {
  const supabase = createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  const weekStartsOn = formatISO(startOfWeek(new Date(), { weekStartsOn: 1 }), { representation: "date" });
  const { data: profile } = user
    ? await supabase.from("profiles").select("display_name, current_league").eq("user_id", user.id).single()
    : { data: null };
  const { data: leaderboard } = user && profile
    ? await supabase
      .from("league_leaderboard")
      .select("weekly_xp, virtual_bot_scores")
      .eq("user_id", user.id)
      .eq("league_id", profile.current_league)
      .eq("week_starts_on", weekStartsOn)
      .maybeSingle()
    : { data: null };
  const userWeeklyXp = leaderboard?.weekly_xp ?? 0;
  const storedBots = Array.isArray(leaderboard?.virtual_bot_scores) ? leaderboard?.virtual_bot_scores : null;
  const bots = incrementBotScores(storedBots ?? generateLeagueBots(user?.id ?? "demo", weekStartsOn, userWeeklyXp));
  const rows = buildLeaderboardRows(profile?.display_name ?? "You", userWeeklyXp, bots);
  const userRow = rows.find((row) => row.isUser);

  return (
    <AppShell>
      <div className="mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <p className="font-black uppercase text-slate-500">{profile?.current_league ?? "Bronze"} league</p>
          <h1 className="text-4xl font-black text-ink">Promotion arena</h1>
        </div>
        <div className="rounded-2xl border-2 border-ink bg-banana px-5 py-3 font-black text-ink shadow-hard">
          Your rank: #{userRow?.rank ?? 30}
        </div>
      </div>
      <LeagueTable rows={rows} />
    </AppShell>
  );
}

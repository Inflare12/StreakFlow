import { format, parseISO, subDays } from "date-fns";
import { AppShell } from "@/components/ui/app-shell";
import { AnalyticsCharts } from "@/components/reports/analytics-charts";
import { CoachCards } from "@/components/reports/coach-card";
import { generateCoachRecommendations } from "@/lib/recommendations/coach";
import { canAccessPremium } from "@/lib/stripe/subscription";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { FocusLog, SubscriptionStatus } from "@/types/database";

function buildDaily(logs: FocusLog[]) {
  return Array.from({ length: 7 }).map((_, index) => {
    const date = subDays(new Date(), 6 - index);
    const key = format(date, "yyyy-MM-dd");
    return {
      day: format(date, "EEE"),
      minutes: logs
        .filter((log) => log.completed_at.startsWith(key))
        .reduce((sum, log) => sum + log.duration_minutes, 0)
    };
  });
}

function buildCategories(logs: FocusLog[]) {
  const buckets = new Map<string, number>();
  logs.forEach((log) => buckets.set(log.category, (buckets.get(log.category) ?? 0) + log.duration_minutes));
  return [...buckets.entries()].map(([name, value]) => ({ name, value }));
}

export default async function ReportsPage() {
  const supabase = createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: appUser } = user
    ? await supabase.from("users").select("subscription_status").eq("id", user.id).single()
    : { data: null };
  const { data: logs } = user
    ? await supabase.from("focus_logs").select("*").eq("user_id", user.id).gte("completed_at", subDays(new Date(), 30).toISOString())
    : { data: [] };
  const focusLogs = (logs ?? []) as FocusLog[];
  const report = generateCoachRecommendations(focusLogs, new Date());
  const isPremium = canAccessPremium((appUser?.subscription_status ?? "free") as SubscriptionStatus);
  const current = report.metrics.velocityTrend.currentWeekMinutes;
  const previous = report.metrics.velocityTrend.previousWeekMinutes;
  const delta = report.metrics.velocityTrend.deltaPercent;

  return (
    <AppShell>
      <div className="mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <p className="font-black uppercase text-slate-500">Analytics</p>
          <h1 className="text-4xl font-black text-ink">Your focus report</h1>
        </div>
        <div className="rounded-2xl border-2 border-ink bg-mint px-5 py-3 font-black text-ink shadow-hard">
          {delta >= 0 ? "+" : ""}{delta}% vs last week
        </div>
      </div>
      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-3xl border-4 border-ink bg-banana p-5 shadow-hard">
          <p className="font-black uppercase text-ink/70">This week</p>
          <p className="text-4xl font-black text-ink">{Math.round(current / 60)}h focused</p>
        </div>
        <div className="rounded-3xl border-4 border-ink bg-white p-5 shadow-hard">
          <p className="font-black uppercase text-slate-500">Previous week</p>
          <p className="text-4xl font-black text-ink">{Math.round(previous / 60)}h focused</p>
        </div>
      </div>
      <div className="grid gap-6">
        <AnalyticsCharts daily={buildDaily(focusLogs)} categories={buildCategories(focusLogs)} />
        <CoachCards recommendations={report.recommendations} isPremium={isPremium} />
      </div>
    </AppShell>
  );
}

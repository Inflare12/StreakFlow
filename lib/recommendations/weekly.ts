import { formatISO, startOfDay, subDays } from "date-fns";
import type { SupabaseClient } from "@supabase/supabase-js";
import { generateCoachRecommendations } from "@/lib/recommendations/coach";
import { sendWeeklyVictoryReport } from "@/lib/notifications/daily";

export async function runWeeklyCoachReports(supabase: SupabaseClient, now = new Date()) {
  const windowStart = formatISO(startOfDay(subDays(now, 30)), { representation: "date" });
  const windowEnd = formatISO(startOfDay(now), { representation: "date" });
  const { data: users, error: usersError } = await supabase
    .from("users")
    .select("id, subscription_status")
    .in("subscription_status", ["active", "trialing"]);

  if (usersError) {
    throw new Error(`Unable to query premium users: ${usersError.message}`);
  }

  let generated = 0;

  for (const user of users ?? []) {
    const { data: logs, error: logsError } = await supabase
      .from("focus_logs")
      .select("*")
      .eq("user_id", user.id)
      .gte("completed_at", subDays(now, 30).toISOString());

    if (logsError) {
      throw new Error(`Unable to query focus logs: ${logsError.message}`);
    }

    const report = generateCoachRecommendations(logs ?? [], now);
    const { error: insertError } = await supabase.from("recommendation_reports").insert({
      user_id: user.id,
      window_start: windowStart,
      window_end: windowEnd,
      metrics: report.metrics,
      recommendations: report.recommendations
    });

    if (insertError) {
      throw new Error(`Unable to insert coach report: ${insertError.message}`);
    }

    await sendWeeklyVictoryReport(user.id, report.metrics.velocityTrend.deltaPercent);
    generated += 1;
  }

  return { generated };
}

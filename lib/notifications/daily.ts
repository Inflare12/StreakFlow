import { formatISO, startOfDay } from "date-fns";
import type { SupabaseClient } from "@supabase/supabase-js";
import { appUrl } from "@/lib/env";
import { buildStreakRescueMessage, sendPushNotification } from "@/lib/notifications/onesignal";

export async function runDailyNotificationSweep(supabase: SupabaseClient, now = new Date()) {
  const today = formatISO(startOfDay(now), { representation: "date" });
  const { data, error } = await supabase
    .from("profiles")
    .select("user_id, current_streak, last_active_date")
    .neq("last_active_date", today);

  if (error) {
    throw new Error(`Unable to query inactive users: ${error.message}`);
  }

  const targets = (data ?? []).filter((profile) => profile.current_streak > 0);

  await Promise.all(
    targets.map((profile) =>
      sendPushNotification({
        externalUserIds: [profile.user_id],
        heading: "Streak rescue",
        message: buildStreakRescueMessage(profile.current_streak),
        url: appUrl("/dashboard")
      })
    )
  );

  return { checked: data?.length ?? 0, notified: targets.length };
}

export async function sendLeagueAlert(userId: string, promoted: boolean) {
  return sendPushNotification({
    externalUserIds: [userId],
    heading: promoted ? "Promotion secured" : "League danger zone",
    message: promoted
      ? "You finished in the top 3. New league, sharper competition, bigger bragging rights."
      : "You slipped near demotion. A short focus sprint can still save the week.",
    url: appUrl("/leaderboard")
  });
}

export async function sendWeeklyVictoryReport(userId: string, deltaPercent: number) {
  const direction = deltaPercent >= 0 ? "up" : "down";

  return sendPushNotification({
    externalUserIds: [userId],
    heading: "Weekly focus report",
    message: `Your focus velocity is ${direction} ${Math.abs(deltaPercent)}% this week. Open your report for next week's plan.`,
    url: appUrl("/reports")
  });
}

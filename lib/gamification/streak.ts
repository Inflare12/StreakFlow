import { differenceInCalendarDays, formatISO, startOfDay } from "date-fns";
import type { Profile } from "@/types/database";

export type StreakCalibrationResult = {
  current_streak: number;
  highest_streak: number;
  last_active_date: string;
  streak_freezes_count: number;
  state: "started" | "continued" | "maintained" | "freeze_used" | "reset";
};

export function calibrateStreak(profile: Profile, now = new Date()): StreakCalibrationResult {
  const today = startOfDay(now);
  const lastActive = profile.last_active_date ? startOfDay(new Date(profile.last_active_date)) : null;
  const todayIso = formatISO(today, { representation: "date" });

  // First completed session starts the habit loop.
  if (!lastActive) {
    return {
      current_streak: 1,
      highest_streak: Math.max(profile.highest_streak, 1),
      last_active_date: todayIso,
      streak_freezes_count: profile.streak_freezes_count,
      state: "started"
    };
  }

  const daysSinceActive = differenceInCalendarDays(today, lastActive);

  // Same-day check-ins should never double-count streak progress.
  if (daysSinceActive === 0) {
    return {
      current_streak: profile.current_streak,
      highest_streak: profile.highest_streak,
      last_active_date: todayIso,
      streak_freezes_count: profile.streak_freezes_count,
      state: "maintained"
    };
  }

  // Consecutive calendar days increment the streak.
  if (daysSinceActive === 1) {
    const current = profile.current_streak + 1;

    return {
      current_streak: current,
      highest_streak: Math.max(profile.highest_streak, current),
      last_active_date: todayIso,
      streak_freezes_count: profile.streak_freezes_count,
      state: "continued"
    };
  }

  // A streak freeze protects the streak once, but still advances the active date.
  if (profile.streak_freezes_count > 0) {
    return {
      current_streak: profile.current_streak,
      highest_streak: profile.highest_streak,
      last_active_date: todayIso,
      streak_freezes_count: profile.streak_freezes_count - 1,
      state: "freeze_used"
    };
  }

  // The product spec asks for a hard reset after an unprotected multi-day gap.
  return {
    current_streak: 0,
    highest_streak: profile.highest_streak,
    last_active_date: todayIso,
    streak_freezes_count: profile.streak_freezes_count,
    state: "reset"
  };
}

import { parseISO } from "date-fns";
import type { FocusLog, Profile } from "@/types/database";

export type Achievement = {
  id: string;
  title: string;
  description: string;
  unlocked: boolean;
};

export function evaluateAchievements(profile: Profile, logs: FocusLog[]): Achievement[] {
  const totalMinutes = logs.reduce((sum, log) => sum + log.duration_minutes, 0);
  const categoryCount = new Set(logs.map((log) => log.category)).size;
  const earliestHour = logs.reduce<number | null>((earliest, log) => {
    const hour = parseISO(log.completed_at).getHours();
    return earliest === null ? hour : Math.min(earliest, hour);
  }, null);

  return [
    {
      id: "first-flame",
      title: "First Flame",
      description: "Complete your first focus session.",
      unlocked: logs.length > 0
    },
    {
      id: "week-warrior",
      title: "Week Warrior",
      description: "Protect a 7-day streak.",
      unlocked: profile.current_streak >= 7
    },
    {
      id: "ten-hour-builder",
      title: "10-Hour Builder",
      description: "Log 600 focused minutes.",
      unlocked: totalMinutes >= 600
    },
    {
      id: "range-master",
      title: "Range Master",
      description: "Work across four task categories.",
      unlocked: categoryCount >= 4
    },
    {
      id: "morning-spark",
      title: "Morning Spark",
      description: "Complete a session before 8 AM.",
      unlocked: earliestHour !== null && earliestHour < 8
    }
  ];
}

import { format, isToday, parseISO, startOfWeek } from "date-fns";
import type { FocusLog } from "@/types/database";

export type DailyQuest = {
  id: string;
  title: string;
  rewardXp: number;
  progress: number;
  target: number;
  unit: "minutes" | "sessions" | "categories";
};

export function buildDailyQuests(logs: FocusLog[], now = new Date()): DailyQuest[] {
  const todayLogs = logs.filter((log) => isToday(parseISO(log.completed_at)));
  const todayMinutes = todayLogs.reduce((sum, log) => sum + log.duration_minutes, 0);
  const categories = new Set(todayLogs.map((log) => log.category));

  return [
    {
      id: "micro-start",
      title: "Complete one focus sprint",
      rewardXp: 15,
      progress: Math.min(todayLogs.length, 1),
      target: 1,
      unit: "sessions"
    },
    {
      id: "deep-work",
      title: "Log 45 focused minutes",
      rewardXp: 30,
      progress: Math.min(todayMinutes, 45),
      target: 45,
      unit: "minutes"
    },
    {
      id: "range-builder",
      title: "Touch two task categories",
      rewardXp: 20,
      progress: Math.min(categories.size, 2),
      target: 2,
      unit: "categories"
    }
  ];
}

export function weeklyGoalProgress(logs: FocusLog[], weeklyGoalMinutes = 600, now = new Date()) {
  const weekStart = startOfWeek(now, { weekStartsOn: 1 });
  const minutes = logs
    .filter((log) => parseISO(log.completed_at) >= weekStart)
    .reduce((sum, log) => sum + log.duration_minutes, 0);

  return {
    weekLabel: `Week of ${format(weekStart, "MMM d")}`,
    minutes,
    target: weeklyGoalMinutes,
    percent: Math.min(100, Math.round((minutes / weeklyGoalMinutes) * 100))
  };
}

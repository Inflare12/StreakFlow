import { differenceInMinutes, format, getDay, parseISO, startOfDay, subDays } from "date-fns";
import type { FocusLog } from "@/types/database";

export type ProductivityMetrics = {
  peakFocusWindow: {
    label: string;
    startHour: number;
    totalMinutes: number;
  };
  frictionPoint: {
    label: string;
    reason: string;
    dropPercent: number;
  };
  velocityTrend: {
    direction: "up" | "down" | "flat";
    deltaPercent: number;
    currentWeekMinutes: number;
    previousWeekMinutes: number;
  };
};

const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export function processProductivityMetrics(logs: FocusLog[], now = new Date()): ProductivityMetrics {
  const thirtyDaysAgo = subDays(now, 30);
  const sevenDaysAgo = subDays(now, 7);
  const fourteenDaysAgo = subDays(now, 14);
  const recentLogs = logs.filter((log) => parseISO(log.completed_at) >= thirtyDaysAgo);
  const hourBuckets = new Map<number, number>();
  const categoryBuckets = new Map<string, number[]>();
  const dayBuckets = new Map<number, number[]>();

  for (const log of recentLogs) {
    const completedAt = parseISO(log.completed_at);
    const hour = completedAt.getHours();
    const blockStart = hour - (hour % 2);

    hourBuckets.set(blockStart, (hourBuckets.get(blockStart) ?? 0) + log.duration_minutes);
    categoryBuckets.set(log.category, [...(categoryBuckets.get(log.category) ?? []), log.duration_minutes]);
    dayBuckets.set(getDay(completedAt), [...(dayBuckets.get(getDay(completedAt)) ?? []), log.duration_minutes]);
  }

  const peak = [...hourBuckets.entries()].sort((a, b) => b[1] - a[1])[0] ?? [9, 0];
  const frictionByCategory = findLargestDrop(categoryBuckets, "category");
  const frictionByDay = findLargestDrop(dayBuckets, "day");
  const friction = frictionByCategory.dropPercent >= frictionByDay.dropPercent ? frictionByCategory : frictionByDay;
  const currentWeekMinutes = logs
    .filter((log) => parseISO(log.completed_at) >= sevenDaysAgo)
    .reduce((sum, log) => sum + log.duration_minutes, 0);
  const previousWeekMinutes = logs
    .filter((log) => {
      const completedAt = parseISO(log.completed_at);
      return completedAt >= fourteenDaysAgo && completedAt < sevenDaysAgo;
    })
    .reduce((sum, log) => sum + log.duration_minutes, 0);
  const deltaPercent = previousWeekMinutes === 0
    ? currentWeekMinutes > 0 ? 100 : 0
    : Math.round(((currentWeekMinutes - previousWeekMinutes) / previousWeekMinutes) * 100);

  return {
    peakFocusWindow: {
      label: `${formatHour(peak[0])}-${formatHour(peak[0] + 2)}`,
      startHour: peak[0],
      totalMinutes: peak[1]
    },
    frictionPoint: friction,
    velocityTrend: {
      direction: Math.abs(deltaPercent) < 5 ? "flat" : deltaPercent > 0 ? "up" : "down",
      deltaPercent,
      currentWeekMinutes,
      previousWeekMinutes
    }
  };
}

function findLargestDrop<T extends string | number>(buckets: Map<T, number[]>, kind: "category" | "day") {
  let weakest: { label: string; average: number } | null = null;
  let strongest: { label: string; average: number } | null = null;

  for (const [key, values] of buckets.entries()) {
    const average = values.reduce((sum, value) => sum + value, 0) / values.length;
    const label = kind === "day" ? DAY_NAMES[Number(key)] : String(key);

    if (!weakest || average < weakest.average) weakest = { label, average };
    if (!strongest || average > strongest.average) strongest = { label, average };
  }

  if (!weakest || !strongest || strongest.average === 0) {
    return {
      label: "No clear friction point yet",
      reason: "More sessions are needed before the coach can identify a reliable drop.",
      dropPercent: 0
    };
  }

  const dropPercent = Math.round(((strongest.average - weakest.average) / strongest.average) * 100);

  return {
    label: weakest.label,
    reason: `${kind === "day" ? "Day" : "Category"} average is ${dropPercent}% lower than your strongest pattern.`,
    dropPercent
  };
}

function formatHour(hour: number) {
  const normalized = ((hour % 24) + 24) % 24;
  const suffix = normalized >= 12 ? "PM" : "AM";
  const hour12 = normalized % 12 === 0 ? 12 : normalized % 12;
  return `${hour12}${suffix}`;
}

export function findBrokenStreakDates(logs: FocusLog[], now = new Date()) {
  const activeDates = new Set(logs.map((log) => format(startOfDay(parseISO(log.completed_at)), "yyyy-MM-dd")));
  const brokenDates: string[] = [];

  for (let offset = 1; offset <= 30; offset += 1) {
    const date = subDays(now, offset);
    const previousDate = subDays(date, 1);
    const nextDate = subDays(date, -1);

    if (
      !activeDates.has(format(date, "yyyy-MM-dd")) &&
      activeDates.has(format(previousDate, "yyyy-MM-dd")) &&
      activeDates.has(format(nextDate, "yyyy-MM-dd"))
    ) {
      brokenDates.push(format(date, "yyyy-MM-dd"));
    }
  }

  return brokenDates;
}

import type { FocusLog } from "@/types/database";
import { processProductivityMetrics, type ProductivityMetrics } from "@/lib/recommendations/processor";

export type CoachRecommendation = {
  type: "insight" | "directive" | "challenge";
  title: string;
  body: string;
};

export function generateCoachRecommendations(logs: FocusLog[], now = new Date()) {
  const metrics = processProductivityMetrics(logs, now);
  return {
    metrics,
    recommendations: buildRecommendations(metrics)
  };
}

export function buildRecommendations(metrics: ProductivityMetrics): CoachRecommendation[] {
  const velocity = metrics.velocityTrend;
  const directionText = velocity.direction === "up"
    ? `up ${Math.abs(velocity.deltaPercent)}%`
    : velocity.direction === "down"
      ? `down ${Math.abs(velocity.deltaPercent)}%`
      : "steady";

  return [
    {
      type: "insight",
      title: "Insight",
      body: `Your focus velocity is ${directionText} this week. Your strongest 2-hour focus window is ${metrics.peakFocusWindow.label}, where you logged ${metrics.peakFocusWindow.totalMinutes} focused minutes.`
    },
    {
      type: "directive",
      title: "Actionable Directive",
      body: metrics.frictionPoint.dropPercent >= 30
        ? `Your biggest friction point is ${metrics.frictionPoint.label}. Schedule a 15-minute micro-sprint there before attempting a full hour, then bank the streak first.`
        : "No major 30% drop appeared this month. Keep your first daily session small and early so the streak stays boringly reliable."
    },
    {
      type: "challenge",
      title: "Gamified Challenge",
      body: `Add one 20-minute session outside ${metrics.peakFocusWindow.label} this week to unlock a 50 XP stretch bonus and make your leaderboard rank harder to catch.`
    }
  ];
}

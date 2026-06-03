"use client";

import { useEffect } from "react";
import { useTimerStore } from "@/store/timer-store";

export function useFocusTimer() {
  const timer = useTimerStore();

  // Zustand keeps timer state global; this hook owns the browser interval lifecycle.
  useEffect(() => {
    if (timer.status !== "running") return;

    const intervalId = window.setInterval(() => {
      timer.tick();
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [timer]);

  const totalSeconds = timer.mode === "pomodoro" ? timer.remainingSeconds : timer.elapsedSeconds;
  const minutes = Math.floor(totalSeconds / 60).toString().padStart(2, "0");
  const seconds = (totalSeconds % 60).toString().padStart(2, "0");
  // XP is intentionally simple and legible: one completed minute equals one XP.
  const earnedMinutes = Math.max(1, Math.floor(timer.elapsedSeconds / 60));

  return {
    ...timer,
    displayTime: `${minutes}:${seconds}`,
    earnedMinutes,
    progressPercent:
      timer.mode === "pomodoro"
        ? Math.round(((timer.durationSeconds - timer.remainingSeconds) / timer.durationSeconds) * 100)
        : Math.min(100, Math.round((timer.elapsedSeconds / timer.durationSeconds) * 100))
  };
}

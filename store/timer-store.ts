"use client";

import { create } from "zustand";

type TimerMode = "pomodoro" | "stopwatch";
type TimerStatus = "idle" | "running" | "paused" | "completed";

type TimerState = {
  mode: TimerMode;
  status: TimerStatus;
  durationSeconds: number;
  remainingSeconds: number;
  elapsedSeconds: number;
  taskName: string;
  category: string;
  startedAt: number | null;
  setTaskName: (taskName: string) => void;
  setCategory: (category: string) => void;
  setMode: (mode: TimerMode) => void;
  setDurationMinutes: (minutes: number) => void;
  start: () => void;
  pause: () => void;
  reset: () => void;
  tick: () => void;
};

const DEFAULT_DURATION = 25 * 60;

export const useTimerStore = create<TimerState>((set, get) => ({
  mode: "pomodoro",
  status: "idle",
  durationSeconds: DEFAULT_DURATION,
  remainingSeconds: DEFAULT_DURATION,
  elapsedSeconds: 0,
  taskName: "Deep Work",
  category: "Coding",
  startedAt: null,
  setTaskName: (taskName) => set({ taskName }),
  setCategory: (category) => set({ category }),
  setMode: (mode) => set({ mode, status: "idle", elapsedSeconds: 0, remainingSeconds: get().durationSeconds }),
  setDurationMinutes: (minutes) => {
    const durationSeconds = Math.max(1, minutes) * 60;
    set({ durationSeconds, remainingSeconds: durationSeconds, elapsedSeconds: 0, status: "idle" });
  },
  start: () => set({ status: "running", startedAt: Date.now() }),
  pause: () => set({ status: "paused", startedAt: null }),
  reset: () => set((state) => ({
    status: "idle",
    remainingSeconds: state.durationSeconds,
    elapsedSeconds: 0,
    startedAt: null
  })),
  tick: () => {
    const state = get();
    if (state.status !== "running") return;

    // Stopwatch mode grows elapsed time without a completion boundary.
    if (state.mode === "stopwatch") {
      set({ elapsedSeconds: state.elapsedSeconds + 1 });
      return;
    }

    // Pomodoro mode counts down and transitions to completed at zero.
    const remainingSeconds = Math.max(0, state.remainingSeconds - 1);
    set({
      remainingSeconds,
      elapsedSeconds: state.elapsedSeconds + 1,
      status: remainingSeconds === 0 ? "completed" : "running"
    });
  }
}));

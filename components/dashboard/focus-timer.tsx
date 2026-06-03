"use client";

import { Pause, Play, RotateCcw, Square } from "lucide-react";
import { useState } from "react";
import { useFocusTimer } from "@/hooks/use-focus-timer";

const categories = ["Coding", "Writing", "Design", "Administration"];

export function FocusTimer() {
  const timer = useFocusTimer();
  const [isSaving, setIsSaving] = useState(false);

  async function finishSession() {
    setIsSaving(true);
    try {
      await fetch("/api/focus/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          taskName: timer.taskName,
          category: timer.category,
          durationMinutes: timer.earnedMinutes
        })
      });
      timer.reset();
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <section className="rounded-[2rem] border-4 border-ink bg-white p-6 shadow-hard">
      <div className="flex flex-col gap-4 sm:flex-row">
        <input
          className="min-w-0 flex-1 rounded-2xl border-2 border-ink px-4 py-3 font-bold outline-none"
          value={timer.taskName}
          onChange={(event) => timer.setTaskName(event.target.value)}
          aria-label="Task name"
        />
        <select
          className="rounded-2xl border-2 border-ink bg-white px-4 py-3 font-bold outline-none"
          value={timer.category}
          onChange={(event) => timer.setCategory(event.target.value)}
          aria-label="Task category"
        >
          {categories.map((category) => (
            <option key={category}>{category}</option>
          ))}
        </select>
      </div>

      <div className="mx-auto my-8 grid aspect-square w-full max-w-[340px] place-items-center rounded-full border-[14px] border-ink bg-mint shadow-hard">
        <div className="grid aspect-square w-[82%] place-items-center rounded-full border-4 border-ink bg-white">
          <div className="text-center">
            <p className="text-6xl font-black text-ink sm:text-7xl">{timer.displayTime}</p>
            <p className="mt-2 font-black text-slate-500">{timer.earnedMinutes} XP ready</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-3">
        <button className="rounded-2xl border-2 border-ink bg-mint p-4 shadow-hard" onClick={timer.start} aria-label="Start timer">
          <Play className="mx-auto" />
        </button>
        <button className="rounded-2xl border-2 border-ink bg-banana p-4 shadow-hard" onClick={timer.pause} aria-label="Pause timer">
          <Pause className="mx-auto" />
        </button>
        <button className="rounded-2xl border-2 border-ink bg-white p-4 shadow-hard" onClick={timer.reset} aria-label="Reset timer">
          <RotateCcw className="mx-auto" />
        </button>
        <button className="rounded-2xl border-2 border-ink bg-coral p-4 text-white shadow-hard" onClick={finishSession} disabled={isSaving} aria-label="Complete focus session">
          <Square className="mx-auto" />
        </button>
      </div>
    </section>
  );
}

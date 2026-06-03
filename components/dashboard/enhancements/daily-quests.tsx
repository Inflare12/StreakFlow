import { CheckCircle2, Circle } from "lucide-react";
import type { DailyQuest } from "@/lib/gamification/quests";

export function DailyQuests({ quests }: { quests: DailyQuest[] }) {
  return (
    <section className="rounded-3xl border-4 border-ink bg-white p-5 shadow-hard">
      <h2 className="text-2xl font-black text-ink">Daily quests</h2>
      <div className="mt-4 grid gap-3">
        {quests.map((quest) => {
          const complete = quest.progress >= quest.target;
          const percent = Math.round((quest.progress / quest.target) * 100);

          return (
            <article key={quest.id} className="rounded-2xl border-2 border-ink bg-[#F7FBFF] p-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-black text-ink">{quest.title}</p>
                  <p className="text-sm font-bold text-slate-500">+{quest.rewardXp} bonus XP</p>
                </div>
                {complete ? <CheckCircle2 className="text-mint" /> : <Circle className="text-slate-400" />}
              </div>
              <div className="mt-3 h-4 overflow-hidden rounded-full border-2 border-ink bg-white">
                <div className="h-full bg-mint" style={{ width: `${Math.min(100, percent)}%` }} />
              </div>
              <p className="mt-2 text-sm font-black text-slate-600">
                {quest.progress}/{quest.target} {quest.unit}
              </p>
            </article>
          );
        })}
      </div>
    </section>
  );
}

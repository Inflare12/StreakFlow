import { levelProgress } from "@/lib/gamification/leveling";

export function XpProgress({ currentXp }: { currentXp: number }) {
  const progress = levelProgress(currentXp);

  return (
    <section className="rounded-3xl border-4 border-ink bg-white p-5 shadow-hard">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-black uppercase text-slate-500">Level {progress.level}</p>
          <p className="text-2xl font-black text-ink">{progress.xpIntoLevel}/{progress.needed} XP</p>
        </div>
        <p className="rounded-2xl border-2 border-ink bg-banana px-4 py-2 font-black">{progress.percent}%</p>
      </div>
      <div className="mt-5 h-5 overflow-hidden rounded-full border-2 border-ink bg-slate-100">
        <div className="h-full bg-mint" style={{ width: `${progress.percent}%` }} />
      </div>
    </section>
  );
}

import { BadgeCheck, Lock } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Achievement } from "@/lib/gamification/achievements";

export function AchievementsStrip({ achievements }: { achievements: Achievement[] }) {
  return (
    <section className="rounded-3xl border-4 border-ink bg-white p-5 shadow-hard">
      <h2 className="text-2xl font-black text-ink">Achievements</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {achievements.map((achievement) => (
          <article
            key={achievement.id}
            className={cn(
              "rounded-2xl border-2 border-ink p-4",
              achievement.unlocked ? "bg-banana" : "bg-slate-100 text-slate-500"
            )}
          >
            {achievement.unlocked ? <BadgeCheck className="mb-3" /> : <Lock className="mb-3" />}
            <p className="font-black">{achievement.title}</p>
            <p className="mt-1 text-sm font-bold leading-5">{achievement.description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

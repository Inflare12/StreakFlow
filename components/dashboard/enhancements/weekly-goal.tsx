import { Target } from "lucide-react";

type WeeklyGoal = {
  weekLabel: string;
  minutes: number;
  target: number;
  percent: number;
};

export function WeeklyGoalCard({ goal }: { goal: WeeklyGoal }) {
  return (
    <section className="rounded-3xl border-4 border-ink bg-grape p-5 text-white shadow-hard">
      <div className="flex items-center gap-3">
        <Target />
        <div>
          <p className="font-black uppercase opacity-80">{goal.weekLabel}</p>
          <p className="text-3xl font-black">{goal.percent}% weekly goal</p>
        </div>
      </div>
      <div className="mt-5 h-5 overflow-hidden rounded-full border-2 border-ink bg-white">
        <div className="h-full bg-banana" style={{ width: `${goal.percent}%` }} />
      </div>
      <p className="mt-3 font-black">{goal.minutes}/{goal.target} minutes</p>
    </section>
  );
}

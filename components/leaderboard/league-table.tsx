import { Crown, Medal } from "lucide-react";
import { cn } from "@/lib/utils";

type LeagueRow = {
  id: string;
  name: string;
  weeklyXp: number;
  rank: number;
  promotionZone: boolean;
  isUser: boolean;
};

export function LeagueTable({ rows }: { rows: LeagueRow[] }) {
  return (
    <section className="overflow-hidden rounded-3xl border-4 border-ink bg-white shadow-hard">
      <div className="grid grid-cols-[4rem_1fr_7rem] border-b-4 border-ink bg-sky px-4 py-3 font-black text-white">
        <span>Rank</span>
        <span>Player</span>
        <span className="text-right">XP</span>
      </div>
      <div>
        {rows.map((row) => (
          <div
            key={row.id}
            className={cn(
              "grid grid-cols-[4rem_1fr_7rem] items-center border-b-2 border-ink/15 px-4 py-3 font-black last:border-b-0",
              row.isUser && "bg-banana",
              row.promotionZone && !row.isUser && "bg-mint/15"
            )}
          >
            <div className="flex items-center gap-2">
              {row.rank === 1 ? <Crown size={18} /> : row.promotionZone ? <Medal size={18} /> : null}
              {row.rank}
            </div>
            <div className="truncate">{row.name}{row.isUser ? " (You)" : ""}</div>
            <div className="text-right">{row.weeklyXp}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

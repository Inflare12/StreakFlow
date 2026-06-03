import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type StatCardProps = {
  title: string;
  value: string;
  icon: LucideIcon;
  tone: "orange" | "green" | "blue";
  pulse?: boolean;
};

const tones = {
  orange: "bg-coral text-white",
  green: "bg-mint text-ink",
  blue: "bg-sky text-white"
};

export function StatCard({ title, value, icon: Icon, tone, pulse }: StatCardProps) {
  return (
    <section className={cn("rounded-3xl border-4 border-ink p-5 shadow-hard", tones[tone])}>
      <Icon className={cn("mb-4", pulse && "animate-flame-pulse")} size={34} />
      <p className="text-sm font-black uppercase tracking-wide opacity-80">{title}</p>
      <p className="mt-1 text-3xl font-black">{value}</p>
    </section>
  );
}

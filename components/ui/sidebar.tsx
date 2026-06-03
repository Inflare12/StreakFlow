import Link from "next/link";
import { BarChart3, Clock3, Trophy } from "lucide-react";

const navItems = [
  { href: "/dashboard", label: "Timer", icon: Clock3 },
  { href: "/reports", label: "Reports", icon: BarChart3 },
  { href: "/leaderboard", label: "League", icon: Trophy }
];

export function Sidebar() {
  return (
    <aside className="flex min-h-screen w-full flex-col border-r-4 border-ink bg-white p-5 lg:w-64">
      <Link href="/dashboard" className="mb-8 text-2xl font-black text-ink">
        StreakFlow
      </Link>
      <nav className="grid gap-3">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="flex items-center gap-3 rounded-2xl border-2 border-ink bg-[#F7FBFF] px-4 py-3 font-black text-ink shadow-hard transition-transform hover:-translate-y-0.5"
          >
            <item.icon size={21} />
            {item.label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}

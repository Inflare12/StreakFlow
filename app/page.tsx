import Link from "next/link";
import { ArrowRight, Flame, Trophy } from "lucide-react";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#F7FBFF]">
      <section className="mx-auto flex min-h-screen max-w-6xl flex-col justify-center px-6 py-10">
        <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <p className="mb-4 inline-flex rounded-full border-2 border-ink bg-banana px-4 py-2 text-sm font-black shadow-hard">
              7-day premium trial, then $4.99/month
            </p>
            <h1 className="max-w-3xl text-5xl font-black leading-tight text-ink sm:text-6xl">
              StreakFlow
            </h1>
            <p className="mt-5 max-w-2xl text-xl font-bold leading-8 text-slate-700">
              A bright, tiny productivity arena where every focused minute becomes XP, streak protection, league pressure, and Sunday coaching.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link href="/dashboard" className="inline-flex items-center gap-2 rounded-2xl border-2 border-ink bg-mint px-6 py-4 font-black text-ink shadow-hard">
                Open timer <ArrowRight size={20} />
              </Link>
              <Link href="/reports" className="inline-flex items-center gap-2 rounded-2xl border-2 border-ink bg-white px-6 py-4 font-black text-ink shadow-hard">
                View reports
              </Link>
            </div>
          </div>
          <div className="rounded-[2rem] border-4 border-ink bg-white p-6 shadow-hard">
            <div className="grid gap-4">
              <div className="rounded-3xl border-2 border-ink bg-coral p-6 text-white">
                <Flame className="mb-4 animate-flame-pulse" size={54} />
                <p className="text-4xl font-black">12-day streak</p>
              </div>
              <div className="rounded-3xl border-2 border-ink bg-sky p-6 text-white">
                <Trophy className="mb-4" size={54} />
                <p className="text-4xl font-black">Diamond chase</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

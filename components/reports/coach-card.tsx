import { Sparkles } from "lucide-react";
import { PremiumCheckoutButton } from "@/components/billing/premium-checkout-button";
import { cn } from "@/lib/utils";
import type { CoachRecommendation } from "@/lib/recommendations/coach";

export function CoachCards({
  recommendations,
  isPremium
}: {
  recommendations: CoachRecommendation[];
  isPremium: boolean;
}) {
  return (
    <section className="relative rounded-3xl border-4 border-ink bg-white p-5 shadow-hard">
      <div className="mb-4 flex items-center gap-3">
        <Sparkles />
        <h2 className="text-2xl font-black text-ink">AI Coach</h2>
      </div>
      <div className={cn("grid gap-4 md:grid-cols-3", !isPremium && "blur-sm")}>
        {recommendations.map((recommendation) => (
          <article key={recommendation.type} className="rounded-2xl border-2 border-ink bg-[#F7FBFF] p-4">
            <p className="font-black text-ink">{recommendation.title}</p>
            <p className="mt-2 font-semibold leading-7 text-slate-700">{recommendation.body}</p>
          </article>
        ))}
      </div>
      {!isPremium && (
        <div className="absolute inset-0 grid place-items-center rounded-3xl bg-white/35 backdrop-blur-md">
          <PremiumCheckoutButton />
        </div>
      )}
    </section>
  );
}

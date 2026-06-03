"use client";

import { Sparkles } from "lucide-react";
import { useState } from "react";

export function PremiumCheckoutButton({ label = "Unlock Premium AI Coach" }: { label?: string }) {
  const [isLoading, setIsLoading] = useState(false);

  async function startCheckout() {
    setIsLoading(true);
    try {
      const response = await fetch("/api/stripe/checkout", { method: "POST" });
      const payload = await response.json();

      if (!response.ok || !payload.url) {
        throw new Error(payload.error ?? "Unable to start checkout");
      }

      window.location.assign(payload.url);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <button
      className="inline-flex items-center gap-2 rounded-2xl border-2 border-ink bg-banana px-6 py-4 font-black text-ink shadow-hard disabled:opacity-70"
      onClick={startCheckout}
      disabled={isLoading}
    >
      <Sparkles size={20} />
      {isLoading ? "Opening Stripe..." : label}
    </button>
  );
}

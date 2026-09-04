"use client";

import { useState } from "react";
import { PRICES } from "@/lib/config";
import { useRouter } from "next/navigation";

const PLAN_ACCENT: Record<string, { card: string; chip: string; btn: string }> = {
  one_repair: { card: "card-accent-copper", chip: "chip chip-copper", btn: "btn btn-primary" },
  personal: { card: "card-accent-teal", chip: "chip chip-teal", btn: "btn btn-copper" },
  business: { card: "card-accent-indigo", chip: "chip chip-indigo", btn: "btn btn-primary" },
  support: { card: "card-accent-slate", chip: "chip chip-slate", btn: "btn btn-primary" },
};

export function PricingTable({ signedIn }: { signedIn: boolean }) {
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  async function buy(plan: string) {
    setError(null);
    if (!signedIn) {
      router.push(`/signup?next=/pricing&plan=${plan}`);
      return;
    }
    setBusy(plan);
    const res = await fetch("/api/stripe/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ plan }),
    });
    const data = await res.json();
    setBusy(null);
    if (!res.ok) {
      setError(data.error || "Checkout unavailable.");
      return;
    }
    if (data.url) window.location.href = data.url;
  }

  return (
    <div>
      {error && <p className="mb-4 rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger">{error}</p>}
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {PRICES.map((p) => {
          const accent = PLAN_ACCENT[p.id] || PLAN_ACCENT.one_repair;
          const featured = "featured" in p && p.featured;
          return (
            <div
              key={p.id}
              className={`card flex flex-col p-6 ${accent.card} ${featured ? "ring-2 ring-copper" : ""}`}
            >
              <p className={accent.chip}>{p.name}</p>
              <p className="mt-3 font-serif text-4xl">
                {p.price}
                <span className="ml-1 text-base text-muted">{p.period === "once" ? "" : p.period}</span>
              </p>
              <p className="mt-3 text-sm text-ink-soft">{p.blurb}</p>
              <ul className="mt-5 flex-1 space-y-2 text-sm">
                {p.features.map((f) => (
                  <li key={f}>· {f}</li>
                ))}
              </ul>
              <button
                className={`${featured ? "btn btn-copper" : accent.btn} mt-6 w-full`}
                disabled={busy === p.id}
                onClick={() => buy(p.id)}
              >
                {busy === p.id ? "Redirecting…" : signedIn ? "Continue" : "Create account"}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

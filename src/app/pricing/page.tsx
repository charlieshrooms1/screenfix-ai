import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { PricingTable } from "@/components/PricingTable";
import { getSession } from "@/lib/auth";
import { hasStripe } from "@/lib/config";

export const metadata = { title: "Pricing" };

export default async function PricingPage() {
  const session = await getSession();
  return (
    <>
      <SiteHeader />
      <main className="hero-wash mx-auto max-w-6xl px-5 py-16">
        <p className="chip chip-copper">Metered diagnoses</p>
        <h1 className="mt-4 text-5xl">Pricing</h1>
        <p className="mt-3 max-w-xl text-ink-soft">
          One repair is a single credit. Subscriptions refill each month. Higher plans unlock more
          volume; shared history and branded reports are coming next.
        </p>
        {!hasStripe() && (
          <p className="mt-6 rounded-xl border border-warn/40 bg-warn/10 px-4 py-3 text-sm">
            Stripe keys are not set. Checkout is disabled; local accounts still receive a demo credit
            so you can run the product without paying.
          </p>
        )}
        <div className="mt-10">
          <PricingTable signedIn={Boolean(session)} />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

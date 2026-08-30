import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export const metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-2xl px-5 py-16">
        <h1 className="text-4xl">Privacy</h1>
        <p className="mt-2 text-sm text-muted">Last updated 29 August 2026.</p>
        <div className="mt-8 space-y-4 text-ink-soft">
          <p>
            ScreenFix AI is a diagnostic tool. You upload screenshots or short recordings of a computer
            problem. We use that media to produce numbered repair steps.
          </p>
          <p>
            <strong className="text-ink">What we store.</strong> Your email, hashed password (or a
            Supabase user id), credit balance, and the cases you choose to save. Unsaved uploads expire
            about an hour after diagnosis and are deleted from local disk or the configured R2 bucket.
          </p>
          <p>
            <strong className="text-ink">What we send to models.</strong> When a vision API key is
            configured, image frames and your optional question are sent to OpenAI or Anthropic to
            produce a diagnosis. Please don’t upload screenshots that show passwords, payment cards, or ID documents.
            If one slips through, we skip the diagnosis and delete the file.
          </p>
          <p>
            <strong className="text-ink">Payments.</strong> Card details are handled by Stripe. We store
            a customer id and subscription id so we can meter credits and open the billing portal.
          </p>
          <p>
            <strong className="text-ink">Cookies.</strong> An HTTP-only session cookie keeps you signed
            in. We do not use advertising trackers.
          </p>
          <p>
            Questions: email the operator listed in your deployment, or run the app locally with no
            third-party keys at all.
          </p>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

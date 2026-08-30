import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export const metadata = { title: "Terms" };

export default function TermsPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-2xl px-5 py-16">
        <h1 className="text-4xl">Terms</h1>
        <p className="mt-2 text-sm text-muted">Last updated 29 August 2026.</p>
        <div className="mt-8 space-y-4 text-ink-soft">
          <p>
            ScreenFix AI provides suggested repair steps from screenshots and short recordings. It is
            not a human technician, not legal advice, and not a warranty that following a step will fix
            your machine.
          </p>
          <p>
            You must only upload screens you are allowed to share. Do not use the service to take over
            accounts, bypass identity checks, or make dangerous system changes. We refuse those requests
            and do not charge a paid credit for the refusal.
          </p>
          <p>
            Credits are consumed when a diagnosis is produced. Demo diagnoses are marked as demo. If a
            diagnosis fails before a result is stored, the credit is returned. Refund requests on a
            completed case are reviewed by the operator; they are not automatic.
          </p>
          <p>
            The software is provided as-is. We are not liable for data loss, downtime, or actions you
            take on your computer after reading a step list.
          </p>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { APP_URL } from "@/lib/config";

export const metadata = { title: "Embed widget" };

const snippet = `<a href="${APP_URL}/app/new" style="display:inline-flex;align-items:center;gap:8px;padding:10px 14px;border-radius:999px;background:#161c19;color:#f3efe6;font:500 14px/1 IBM Plex Sans,system-ui,sans-serif;text-decoration:none">
  Having trouble? Record what happened.
</a>`;

export default function EmbedPage() {
  return (
    <>
      <SiteHeader />
      <main className="hero-wash mx-auto max-w-3xl px-5 py-16">
        <p className="chip chip-indigo">For software vendors</p>
        <h1 className="mt-4 text-4xl">A “Having trouble?” widget</h1>
        <p className="mt-3 text-ink-soft">
          Paste this near your error states. It sends people to ScreenFix with a fresh upload. Team
          branding on the Support plan is still a stub — the link is real.
        </p>
        <pre className="card card-accent-indigo mt-8 overflow-x-auto p-5 text-sm leading-relaxed">{snippet}</pre>
        <p className="mt-4 text-sm text-muted">
          Point the href at your own deployment when you ship this. No Chrome extension required.
        </p>
      </main>
      <SiteFooter />
    </>
  );
}

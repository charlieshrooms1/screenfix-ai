import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { PRICES } from "@/lib/config";
import { EXAMPLES } from "@/lib/examples";

const STEPS = [
  {
    n: "01",
    t: "Capture the mess",
    d: "Drop a PNG/JPG/WEBP screenshot or a short MP4/WEBM of the failing screen.",
    accent: "card-accent-teal",
    num: "text-teal",
  },
  {
    n: "02",
    t: "We read the pixels",
    d: "A vision model pulls error text, UI chrome, and OS/app clues. Video is split into key frames.",
    accent: "card-accent-copper",
    num: "text-copper",
  },
  {
    n: "03",
    t: "You get numbered clicks",
    d: "Repair steps come back with boxes drawn on the frames so you know what to press.",
    accent: "card-accent-indigo",
    num: "text-indigo",
  },
];

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="hero-wash mx-auto max-w-6xl px-5 pb-16 pt-16 sm:pt-24">
          <p className="chip chip-copper mb-6">Diagnostic repair · not a chatbot</p>
          <h1 className="max-w-3xl text-5xl leading-[1.05] text-ink sm:text-7xl">
            Show me what <em className="italic text-copper">broke.</em>
          </h1>
          <p className="mt-6 max-w-xl text-lg text-ink-soft">
            Upload a screenshot or a short screen recording. ScreenFix returns numbered repair
            steps with marked-up frames — for Windows, websites, and stubborn installers.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/signup" className="btn btn-copper">
              Diagnose a screenshot
            </Link>
            <Link href="/examples" className="btn btn-ghost">
              See a worked example
            </Link>
          </div>
          <p className="mt-4 text-sm text-muted">
            Create a free account to try a diagnosis, then pay only when you need more credits.
          </p>
        </section>

        <section className="border-y border-line section-tint-teal">
          <div className="mx-auto grid max-w-6xl gap-5 px-5 py-16 md:grid-cols-3">
            {STEPS.map((s) => (
              <div key={s.n} className={`card ${s.accent} p-5`}>
                <p className={`mono text-xs ${s.num}`}>{s.n}</p>
                <h2 className="mt-2 text-2xl">{s.t}</h2>
                <p className="mt-2 text-ink-soft">{s.d}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 py-16">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <p className="chip chip-teal">Case files</p>
              <h2 className="mt-3 text-4xl">What a diagnosis looks like</h2>
            </div>
            <Link href="/examples" className="hidden text-sm text-teal sm:inline">
              Browse all examples →
            </Link>
          </div>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {EXAMPLES.map((ex) => (
              <Link
                key={ex.slug}
                href={`/examples/${ex.slug}`}
                className={`card card-accent-${ex.accent} p-5 hover:border-copper/50`}
              >
                <p className="mono text-[11px] uppercase tracking-widest text-muted">{ex.eyebrow}</p>
                <h3 className="mt-2 text-2xl">{ex.title}</h3>
                <p className="mt-2 text-sm text-ink-soft">{ex.diagnosis.summary}</p>
                <p className="mt-4 mono text-xs text-copper">Open sample result</p>
              </Link>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 py-8">
          <div className="card card-accent-indigo p-8">
            <div className="grid gap-8 md:grid-cols-2">
              <div>
                <p className="chip chip-indigo">Pricing</p>
                <h2 className="mt-3 text-4xl">Pay per repair, or keep a monthly stack of credits.</h2>
                <p className="mt-3 text-ink-soft">
                  Usage is metered. Uploads expire after the diagnosis unless you hit Save. No surprise
                  retainers.
                </p>
                <Link href="/pricing" className="btn btn-primary mt-6">
                  Full pricing
                </Link>
              </div>
              <ul className="space-y-3">
                {PRICES.map((p) => (
                  <li key={p.id} className="flex items-baseline justify-between border-b border-line pb-3">
                    <span>
                      <span className="font-medium">{p.name}</span>
                      <span className="ml-2 text-sm text-muted">{p.credits === 1 ? "1 diagnosis" : `${p.credits} diagnoses`}</span>
                    </span>
                    <span className="mono text-sm">
                      {p.price}
                      <span className="text-muted">{p.period === "once" ? "" : p.period}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 py-16">
          <p className="chip chip-slate">Safety</p>
          <h2 className="mt-3 max-w-2xl text-4xl">We refuse the wrong kind of help.</h2>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            <div className="card card-accent-teal p-5">
              <h3 className="text-xl text-teal">In scope</h3>
              <p className="mt-2 text-sm text-ink-soft">
                Windows errors, website failures, installers, confusing settings, “what do I click next?”
              </p>
            </div>
            <div className="card card-accent-amber p-5">
              <h3 className="text-xl text-amber">Out of scope</h3>
              <p className="mt-2 text-sm text-ink-soft">
                Account takeovers, identity-verification bypasses, dangerous system modifications. Refused
                without spending a paid credit.
              </p>
            </div>
            <div className="card card-accent-slate p-5">
              <h3 className="mono text-sm uppercase tracking-widest text-slate">Your uploads</h3>
              <p className="mt-2 text-sm text-ink-soft">
                We use the screenshot to write the steps, then delete it unless you save the case. Skip
                anything with a password or card on screen.
              </p>
            </div>
          </div>
        </section>

        <section className="border-t border-line bg-gradient-to-br from-ink via-ink to-teal-deep text-paper">
          <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-5 py-16 sm:flex-row sm:items-center">
            <h2 className="max-w-xl text-4xl text-paper">Stuck on a dialog? Show us the screen.</h2>
            <Link href="/signup" className="btn btn-copper">
              Start a diagnosis
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

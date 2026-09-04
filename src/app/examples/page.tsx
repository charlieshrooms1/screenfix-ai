import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { EXAMPLES } from "@/lib/examples";

export const metadata = {
  title: "Examples",
};

const ACCENT_CHIP: Record<string, string> = {
  copper: "chip chip-copper",
  teal: "chip chip-teal",
  indigo: "chip chip-indigo",
  amber: "chip chip-amber",
  slate: "chip chip-slate",
};

export default function ExamplesGalleryPage() {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="hero-wash border-b border-line">
          <div className="mx-auto max-w-6xl px-5 py-14 sm:py-18">
            <p className="chip chip-teal">Seeded case files</p>
            <h1 className="mt-4 max-w-2xl text-4xl sm:text-5xl">Example diagnoses</h1>
            <p className="mt-4 max-w-2xl text-ink-soft">
              Worked samples of what ScreenFix returns — numbered steps, marked frames, and a
              practical cause — for common Windows and software snags.
            </p>
            <Link href="/signup" className="btn btn-copper mt-8">
              Diagnose my screenshot
            </Link>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 py-12">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {EXAMPLES.map((ex) => (
              <Link
                key={ex.slug}
                href={`/examples/${ex.slug}`}
                className={`card card-accent-${ex.accent} p-5 transition hover:border-copper/40`}
              >
                <p className={ACCENT_CHIP[ex.accent] || "chip"}>{ex.eyebrow}</p>
                <h2 className="mt-3 text-2xl leading-snug">{ex.title}</h2>
                <p className="mt-2 text-sm text-ink-soft">{ex.diagnosis.summary}</p>
                <p className="mt-4 mono text-xs text-teal">Open sample →</p>
              </Link>
            ))}
          </div>

          <div className="mt-14 card card-accent-teal flex flex-col items-start justify-between gap-4 p-8 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-2xl">Have a stuck dialog of your own?</h2>
              <p className="mt-1 text-sm text-ink-soft">
                Upload a screenshot and get the same style of numbered repair steps.
              </p>
            </div>
            <Link href="/signup" className="btn btn-copper shrink-0">
              Get started
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

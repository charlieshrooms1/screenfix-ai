import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { EXAMPLES, getExample } from "@/lib/examples";
import { ExampleFrame } from "@/components/ExampleFrame";

export function generateStaticParams() {
  return EXAMPLES.map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const ex = getExample(slug);
  return { title: ex ? ex.title : "Example" };
}

const ACCENT_CHIP: Record<string, string> = {
  copper: "chip chip-copper",
  teal: "chip chip-teal",
  indigo: "chip chip-indigo",
  amber: "chip chip-amber",
  slate: "chip chip-slate",
};

export default async function ExamplePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const ex = getExample(slug);
  if (!ex) notFound();
  const d = ex.diagnosis;
  const idx = EXAMPLES.findIndex((e) => e.slug === slug);
  const next = EXAMPLES[(idx + 1) % EXAMPLES.length];

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-5 py-12">
        <p className={ACCENT_CHIP[ex.accent] || "chip"}>Seeded example · not a live diagnosis</p>
        <p className="mt-4 mono text-xs uppercase tracking-widest text-muted">{ex.eyebrow}</p>
        <h1 className="mt-2 max-w-3xl text-4xl sm:text-5xl">{ex.title}</h1>
        <p className="mt-3 max-w-2xl text-ink-soft">“{ex.question}”</p>

        <div className="mt-8 grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-5">
            {ex.frames.map((f) => (
              <ExampleFrame key={f.label} frame={f} />
            ))}
          </div>
          <aside className={`card card-accent-${ex.accent} p-6`}>
            <p className="mono text-xs uppercase tracking-widest text-muted">Likely cause</p>
            <p className="mt-2 text-ink-soft">{d.likelyCause}</p>
            <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
              <span className={ACCENT_CHIP[ex.accent] || "chip"}>
                Confidence {(d.confidence * 100).toFixed(0)}%
              </span>
              <span className="text-muted">{d.osClues.join(" · ")}</span>
            </div>
            <ol className="mt-6 space-y-4">
              {d.steps.map((s) => (
                <li key={s.n} className="flex gap-3">
                  <span className="mono flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-copper text-sm text-white">
                    {s.n}
                  </span>
                  <div>
                    <p className="font-medium">{s.title}</p>
                    <p className="text-sm text-ink-soft">{s.instruction}</p>
                  </div>
                </li>
              ))}
            </ol>
            <Link href="/signup" className="btn btn-primary mt-8 w-full">
              Diagnose my screenshot
            </Link>
          </aside>
        </div>

        <div className="mt-12 flex items-center justify-between border-t border-line pt-6 text-sm">
          <Link href="/examples" className="text-muted hover:text-ink">
            ← All examples
          </Link>
          <Link href={`/examples/${next.slug}`} className="text-teal">
            Next example: {next.title} →
          </Link>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

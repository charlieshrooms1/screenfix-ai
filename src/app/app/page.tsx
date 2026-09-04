import Link from "next/link";
import { getSession } from "@/lib/auth";
import { expireUnsaved, listCasesForUser, getUserById } from "@/lib/db";
import { remainingCredits } from "@/lib/entitlements";
import { hasStripe, hasVision } from "@/lib/config";
import { ManageBilling } from "@/components/ManageBilling";

export const metadata = { title: "Dashboard" };

function statusChip(status: string) {
  if (status === "ready" || status === "done" || status === "complete") return "chip chip-teal";
  if (status === "setup") return "chip chip-amber";
  if (status === "refused") return "chip chip-slate";
  if (status === "error" || status === "failed") return "chip chip-amber";
  return "chip chip-indigo";
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ checkout?: string }>;
}) {
  const session = await getSession();
  if (!session) return null;
  await expireUnsaved();
  const user = await getUserById(session.id);
  const cases = await listCasesForUser(session.id);
  const params = await searchParams;
  const remaining = remainingCredits(user || session);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="chip chip-indigo">Workshop</p>
          <h1 className="mt-3 text-4xl">Your diagnoses</h1>
          <p className="mt-2 text-ink-soft">
            <span className={`chip ${remaining > 0 ? "chip-teal" : "chip-amber"} mr-2`}>
              {remaining} credit{remaining === 1 ? "" : "s"}
            </span>
            left
            {user?.plan && user.plan !== "free" ? ` on the ${user.plan} plan` : " (demo + purchased)"}.
          </p>
        </div>
        <div className="flex gap-3">
          <ManageBilling enabled={hasStripe() && Boolean(user?.stripeCustomerId)} />
          <Link href="/pricing" className="btn btn-ghost">
            Buy credits
          </Link>
        </div>
      </div>

      {params.checkout === "success" && (
        <p className="mt-6 rounded-xl border border-ok/30 bg-ok/10 px-4 py-3 text-sm text-ok">
          Payment recorded. Credits should appear after the Stripe webhook fires (or immediately on this
          machine if you granted them in data/store.json).
        </p>
      )}

      {!hasVision() && (
        <p className="mt-6 rounded-xl border border-warn/40 bg-warn/10 px-4 py-3 text-sm">
          No vision key configured. Add <span className="mono">OPENAI_API_KEY</span> or{" "}
          <span className="mono">ANTHROPIC_API_KEY</span> to diagnose live screenshots. Seeded examples
          still work.
        </p>
      )}

      {cases.length === 0 ? (
        <div className="card card-accent-copper mt-10 p-10 text-center">
          <h2 className="text-2xl">Nothing on the bench yet.</h2>
          <p className="mt-2 text-ink-soft">Drop a screenshot of the dialog that will not go away.</p>
          <Link href="/app/new" className="btn btn-copper mt-6">
            Upload a screen
          </Link>
        </div>
      ) : (
        <ul className="mt-8 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white/50">
          {cases.map((c) => (
            <li key={c.id}>
              <Link href={`/app/cases/${c.id}`} className="flex items-center justify-between gap-4 px-5 py-4 hover:bg-paper-2/80">
                <div>
                  <p className="font-medium">{c.diagnosis?.title || c.question || "Untitled capture"}</p>
                  <p className="mt-1 flex flex-wrap items-center gap-2 mono text-xs text-muted">
                    <span>
                      {new Date(c.createdAt).toLocaleString("en-NZ", { timeZone: "Pacific/Auckland" })} PT
                    </span>
                    {c.demo ? <span className="chip chip-indigo">demo</span> : null}
                    {c.saved ? <span className="chip chip-teal">saved</span> : c.expiresAt ? <span className="chip chip-amber">expires</span> : null}
                    <span className={statusChip(c.status)}>{c.status}</span>
                  </p>
                </div>
                <span className="mono text-xs text-copper">Open</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

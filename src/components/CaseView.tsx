"use client";

import { useState } from "react";
import type { CaseRecord, ChatMessage } from "@/lib/types";

export function CaseView({ record }: { record: CaseRecord }) {
  const [saved, setSaved] = useState(record.saved);
  const [messages, setMessages] = useState<ChatMessage[]>(record.chat);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [rating, setRating] = useState(record.feedback?.rating || 0);
  const [comment, setComment] = useState(record.feedback?.comment || "");
  const d = record.diagnosis;

  async function save() {
    const res = await fetch(`/api/cases/${record.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ save: true }),
    });
    if (res.ok) {
      setSaved(true);
      setNote("Saved. This capture will not auto-delete.");
    }
  }

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!draft.trim()) return;
    setBusy(true);
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ caseId: record.id, message: draft }),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) {
      setNote(data.error || "Chat failed.");
      return;
    }
    setMessages(data.messages);
    setDraft("");
  }

  async function feedback(refundRequested = false) {
    const res = await fetch(`/api/cases/${record.id}/feedback`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rating, comment, refundRequested }),
    });
    const data = await res.json();
    setNote(res.ok ? (refundRequested ? "Refund request sent to the operator." : "Thanks — feedback stored.") : data.error);
  }

  if (record.status === "setup") {
    return (
      <div className="card card-accent-amber p-8">
        <p className="chip chip-amber">Setup required</p>
        <h1 className="mt-3 text-3xl">Add a vision API key</h1>
        <p className="mt-3 text-ink-soft">
          Live diagnosis needs <span className="mono">OPENAI_API_KEY</span> or{" "}
          <span className="mono">ANTHROPIC_API_KEY</span>. Restart the dev server after setting it.
        </p>
      </div>
    );
  }

  if (record.status === "refused" && d) {
    return (
      <div className="card card-accent-slate p-8">
        <p className="chip chip-slate">Refused · credit not charged</p>
        <h1 className="mt-3 text-3xl">{d.title || "Out of scope"}</h1>
        <p className="mt-3 text-ink-soft">{d.safety.reason}</p>
      </div>
    );
  }

  if (!d) {
    return (
      <div className="card card-accent-indigo p-8">
        <p className="chip chip-indigo">Incomplete</p>
        <h1 className="mt-3 text-3xl">No diagnosis yet</h1>
        <p className="mt-3 text-ink-soft">This capture never finished. Start a new one from the dashboard.</p>
      </div>
    );
  }

  const images = record.annotated.length
    ? record.annotated
    : record.media.filter((m) => m.kind === "image" || m.kind === "frame").map((m) => m.filename);

  return (
    <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr]">
      <div>
        <p className={`chip ${d.confidence < 0.45 ? "chip-amber" : "chip-teal"}`}>
          {record.demo ? "Demo diagnosis" : "Ready"}
          {d.confidence < 0.45 ? " · low confidence" : ""}
        </p>
        <h1 className="mt-3 text-4xl">{d.title}</h1>
        <p className="mt-3 text-ink-soft">{d.likelyCause}</p>
        <div className="mt-4 flex flex-wrap gap-2 text-sm text-muted">
          <span className={`chip ${d.confidence < 0.45 ? "chip-amber" : "chip-teal"}`}>Confidence {(d.confidence * 100).toFixed(0)}%</span>
          {d.osClues.map((c) => (
            <span key={c} className="chip chip-indigo">
              {c}
            </span>
          ))}
          {d.appClues.map((c) => (
            <span key={c} className="chip chip-slate">
              {c}
            </span>
          ))}
        </div>
        {d.confidence < 0.45 && (
          <p className="mt-4 rounded-xl border border-warn/40 bg-warn/10 px-4 py-3 text-sm">
            Low confidence — treat these steps as a hypothesis, not a sure fix.
          </p>
        )}

        <div className="mt-8 space-y-4">
          {images.map((name) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={name}
              src={`/api/files/${record.id}/${name}`}
              alt="Annotated capture"
              className="card w-full"
            />
          ))}
        </div>
      </div>

      <div className="space-y-6">
        <ol className="card card-accent-copper space-y-5 p-6">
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

        <div className="card p-6">
          {saved ? (
            <p className="text-sm text-ok">Saved to your history.</p>
          ) : (
            <>
              <p className="text-sm text-ink-soft">
                This upload expires {record.expiresAt ? new Date(record.expiresAt).toLocaleString("en-NZ", { timeZone: "Pacific/Auckland" }) + " PT" : "soon"} unless you save it.
              </p>
              <button className="btn btn-ghost mt-3" onClick={save}>
                Save this case
              </button>
            </>
          )}
        </div>

        <div className="card p-6">
          <h2 className="text-xl">Follow-up</h2>
          <div className="mt-4 max-h-64 space-y-3 overflow-y-auto">
            {messages.length === 0 && <p className="text-sm text-muted">Ask about a step if it is unclear.</p>}
            {messages.map((m) => (
              <p key={m.id} className={`text-sm ${m.role === "user" ? "text-ink" : "text-ink-soft"}`}>
                <span className="mono text-[10px] uppercase tracking-widest text-muted">{m.role}</span>
                <br />
                {m.content}
              </p>
            ))}
          </div>
          <form onSubmit={send} className="mt-4 flex gap-2">
            <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="What should I click if that menu is missing?" />
            <button className="btn btn-primary shrink-0" disabled={busy}>
              Send
            </button>
          </form>
        </div>

        <div className="card p-6">
          <h2 className="text-xl">Feedback</h2>
          <div className="mt-3 flex gap-2">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setRating(n)}
                className={`h-9 w-9 rounded-full border ${rating >= n ? "border-copper bg-copper text-white" : "border-line"}`}
              >
                {n}
              </button>
            ))}
          </div>
          <textarea className="mt-3 min-h-20" value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Did this actually fix it?" />
          <div className="mt-3 flex flex-wrap gap-2">
            <button className="btn btn-ghost" type="button" onClick={() => feedback(false)}>
              Submit
            </button>
            <button className="btn btn-ghost" type="button" onClick={() => feedback(true)}>
              Request refund
            </button>
          </div>
        </div>
        {note && <p className="text-sm text-teal">{note}</p>}
      </div>
    </div>
  );
}

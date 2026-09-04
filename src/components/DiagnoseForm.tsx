"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function DiagnoseForm({
  remaining,
  hasStripe,
  hasVision,
}: {
  remaining: number;
  hasStripe: boolean;
  hasVision: boolean;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [question, setQuestion] = useState("");
  const [busy, setBusy] = useState<"idle" | "upload" | "diagnose">("idle");
  const [error, setError] = useState<string | null>(null);
  const [setup, setSetup] = useState<string | null>(null);
  const router = useRouter();

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSetup(null);
    if (!file) {
      setError("Choose a screenshot or short recording.");
      return;
    }
    if (remaining <= 0 && hasStripe) {
      router.push("/pricing");
      return;
    }
    if (remaining <= 0 && !hasStripe) {
      setError("Demo diagnoses are used up on this account.");
      return;
    }
    setBusy("upload");
    const form = new FormData();
    form.append("file", file);
    form.append("question", question);
    const up = await fetch("/api/upload", { method: "POST", body: form });
    const upData = await up.json();
    if (!up.ok) {
      setBusy("idle");
      setError(upData.error || "Upload failed.");
      return;
    }
    setBusy("diagnose");
    const diag = await fetch("/api/diagnose", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ caseId: upData.caseId }),
    });
    const diagData = await diag.json();
    setBusy("idle");
    if (diag.status === 402) {
      router.push("/pricing");
      return;
    }
    if (diag.status === 503 || diagData.code === "NO_VISION_KEY") {
      setSetup(diagData.error || "Add OPENAI_API_KEY to diagnose.");
      return;
    }
    if (!diag.ok) {
      setError(diagData.error || "Diagnosis failed.");
      return;
    }
    router.push(`/app/cases/${upData.caseId}`);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="card card-accent-copper mt-8 p-6">
      {!hasVision && (
        <p className="mb-4 rounded-xl border border-warn/40 bg-warn/10 px-4 py-3 text-sm">
          Setup required: add <span className="mono">OPENAI_API_KEY</span> (or ANTHROPIC_API_KEY) to
          the environment, then retry. Seeded examples on the public site still work.
        </p>
      )}
      {remaining <= 0 && hasStripe && (
        <p className="mb-4 rounded-xl border border-copper/40 bg-copper/10 px-4 py-3 text-sm">
          No credits left. You will be sent to Checkout.
        </p>
      )}
      <label className="block">
        <span className="text-sm">Screenshot or recording</span>
        <input
          className="mt-2"
          type="file"
          accept="image/png,image/jpeg,image/webp,video/mp4,video/webm"
          onChange={(e) => setFile(e.target.files?.[0] || null)}
        />
      </label>
      {file && (
        <p className="mt-2 mono text-xs text-muted">
          {file.name} · {(file.size / 1024).toFixed(0)} KB
        </p>
      )}
      <label className="mt-5 block">
        <span className="text-sm">What should happen instead? (optional)</span>
        <textarea
          className="mt-2 min-h-24"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="e.g. The installer dies at 70% and I need this runtime for a game."
        />
      </label>
      {error && <p className="mt-4 text-sm text-danger">{error}</p>}
      {setup && <p className="mt-4 text-sm text-warn">{setup}</p>}
      <button className="btn btn-copper mt-6 w-full" disabled={busy !== "idle"}>
        {busy === "upload" ? "Uploading…" : busy === "diagnose" ? "Reading the screen…" : "Run diagnosis"}
      </button>
      <p className="mt-3 text-xs text-muted">
        Uploads expire after diagnosis unless you click Save. Do not include passwords, cards, or IDs.
      </p>
    </form>
  );
}

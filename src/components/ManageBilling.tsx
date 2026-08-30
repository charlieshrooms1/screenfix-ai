"use client";

import { useState } from "react";

export function ManageBilling({ enabled }: { enabled: boolean }) {
  const [error, setError] = useState<string | null>(null);
  if (!enabled) return null;
  async function open() {
    setError(null);
    const res = await fetch("/api/billing/portal", { method: "POST" });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Portal unavailable.");
      return;
    }
    window.location.href = data.url;
  }
  return (
    <div>
      <button className="btn btn-ghost" onClick={open}>
        Manage billing
      </button>
      {error && <p className="mt-2 text-xs text-danger">{error}</p>}
    </div>
  );
}

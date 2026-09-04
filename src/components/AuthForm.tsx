"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") || "/app";

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const res = await fetch(mode === "login" ? "/api/auth/login" : "/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) {
      setError(data.error || "That did not work.");
      return;
    }
    router.push(next);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="card card-accent-copper mx-auto w-full max-w-md p-8">
      <p className={`chip ${mode === "login" ? "chip-teal" : "chip-copper"}`}>
        {mode === "login" ? "Welcome back" : "Local or hosted auth"}
      </p>
      <h1 className="mt-4 text-3xl">{mode === "login" ? "Sign in" : "Create an account"}</h1>
      <p className="mt-2 text-sm text-ink-soft">
        {mode === "signup"
          ? "Email and password. If Supabase env vars are set we use them; otherwise a signed cookie on this machine."
          : "Use the email you registered with."}
      </p>
      <label className="mt-6 block text-sm">
        Email
        <input className="mt-1" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>
      <label className="mt-4 block text-sm">
        Password
        <input
          className="mt-1"
          type="password"
          required
          minLength={8}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </label>
      {error && <p className="mt-4 text-sm text-danger">{error}</p>}
      <button className="btn btn-copper mt-6 w-full" disabled={busy}>
        {busy ? "Working…" : mode === "login" ? "Sign in" : "Create account"}
      </button>
      <p className="mt-4 text-center text-sm text-muted">
        {mode === "login" ? (
          <>
            New here? <Link href="/signup" className="text-teal">Create an account</Link>
          </>
        ) : (
          <>
            Already have one? <Link href="/login" className="text-teal">Sign in</Link>
          </>
        )}
      </p>
    </form>
  );
}

import { NextResponse } from "next/server";
import { signup } from "@/lib/auth";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export async function POST(req: Request) {
  const limited = rateLimit(`signup:${clientIp(req)}`, 8, 60 * 60 * 1000);
  if (!limited.ok) {
    return NextResponse.json({ error: "Too many signups from this network." }, { status: 429 });
  }
  const body = await req.json().catch(() => null);
  const email = String(body?.email || "").trim();
  const password = String(body?.password || "");
  if (!email.includes("@") || password.length < 8) {
    return NextResponse.json({ error: "Use a real email and a password of at least 8 characters." }, { status: 400 });
  }
  try {
    const user = await signup(email, password);
    return NextResponse.json({ user });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Sign up failed." }, { status: 400 });
  }
}

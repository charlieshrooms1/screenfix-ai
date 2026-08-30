import { NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import { getUserById } from "@/lib/db";
import { hasStripe } from "@/lib/config";
import { createPortal } from "@/lib/stripe";

export async function POST() {
  let session;
  try {
    session = await requireSession();
  } catch {
    return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  }
  if (!hasStripe()) {
    return NextResponse.json({ error: "Stripe is not configured." }, { status: 503 });
  }
  const user = await getUserById(session.id);
  if (!user?.stripeCustomerId) {
    return NextResponse.json({ error: "No billing customer yet. Buy a plan first." }, { status: 400 });
  }
  try {
    const url = await createPortal(user.stripeCustomerId);
    return NextResponse.json({ url });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Portal failed." }, { status: 400 });
  }
}

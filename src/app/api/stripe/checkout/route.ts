import { NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import { hasStripe } from "@/lib/config";
import { createCheckout } from "@/lib/stripe";

export async function POST(req: Request) {
  let session;
  try {
    session = await requireSession();
  } catch {
    return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  }
  if (!hasStripe()) {
    return NextResponse.json(
      { error: "Stripe is not configured. Local demo credits still work on /app/new." },
      { status: 503 },
    );
  }
  const body = await req.json().catch(() => null);
  const plan = String(body?.plan || "");
  try {
    const url = await createCheckout(session.id, session.email, plan);
    return NextResponse.json({ url });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Checkout failed." }, { status: 400 });
  }
}

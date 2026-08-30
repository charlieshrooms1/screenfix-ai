import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { stripe, applyCheckoutSession } from "@/lib/stripe";
import { logEvent } from "@/lib/db";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const s = stripe();
  if (!s) return NextResponse.json({ error: "Stripe disabled" }, { status: 503 });
  const sig = req.headers.get("stripe-signature");
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!sig || !secret) return NextResponse.json({ error: "Missing webhook secret" }, { status: 400 });
  const raw = await req.text();
  let event: Stripe.Event;
  try {
    event = s.webhooks.constructEvent(raw, sig, secret);
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    await applyCheckoutSession(event.data.object as Stripe.Checkout.Session);
  }
  if (event.type === "invoice.paid") {
    const invoice = event.data.object as Stripe.Invoice;
    await logEvent("stripe.invoice.paid", { id: invoice.id, customer: invoice.customer });
  }
  if (event.type === "customer.subscription.deleted") {
    await logEvent("stripe.subscription.deleted", { id: (event.data.object as Stripe.Subscription).id });
  }
  return NextResponse.json({ received: true });
}

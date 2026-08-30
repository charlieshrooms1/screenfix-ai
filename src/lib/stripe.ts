import Stripe from "stripe";
import { hasStripe, APP_URL, PRICES } from "./config";
import { getUserById, upsertUser, logEvent } from "./db";
import { grantPurchase } from "./entitlements";

let client: Stripe | null = null;

export function stripe() {
  if (!hasStripe()) return null;
  if (!client) client = new Stripe(process.env.STRIPE_SECRET_KEY!);
  return client;
}

export function priceIdFor(plan: string) {
  const row = PRICES.find((p) => p.id === plan);
  if (!row) return null;
  return process.env[row.envPrice] || null;
}

export async function createCheckout(userId: string, email: string, plan: string) {
  const s = stripe();
  if (!s) throw new Error("Stripe is not configured");
  const price = priceIdFor(plan);
  if (!price) throw new Error(`Missing Stripe price id for ${plan}. Set ${plan} in env.`);
  const user = await getUserById(userId);
  const session = await s.checkout.sessions.create({
    mode: plan === "one_repair" ? "payment" : "subscription",
    customer_email: user?.stripeCustomerId ? undefined : email,
    customer: user?.stripeCustomerId || undefined,
    line_items: [{ price, quantity: 1 }],
    success_url: `${APP_URL}/app?checkout=success`,
    cancel_url: `${APP_URL}/pricing?checkout=cancel`,
    client_reference_id: userId,
    metadata: { userId, plan },
    allow_promotion_codes: true,
  });
  return session.url;
}

export async function createPortal(customerId: string) {
  const s = stripe();
  if (!s) throw new Error("Stripe is not configured");
  const session = await s.billingPortal.sessions.create({
    customer: customerId,
    return_url: `${APP_URL}/app`,
  });
  return session.url;
}

export async function applyCheckoutSession(session: Stripe.Checkout.Session) {
  const userId = session.metadata?.userId || session.client_reference_id;
  const plan = session.metadata?.plan;
  if (!userId || !plan) return;
  const user = await getUserById(userId);
  if (!user) return;
  if (typeof session.customer === "string") user.stripeCustomerId = session.customer;
  if (typeof session.subscription === "string") user.stripeSubscriptionId = session.subscription;
  await grantPurchase(user, plan);
  await logEvent("stripe.checkout", { userId, plan, sessionId: session.id });
}

export async function applySubscriptionRenewal(userId: string, plan: string) {
  const user = await getUserById(userId);
  if (!user) return;
  user.plan = plan as typeof user.plan;
  await grantPurchase(user, plan);
  await upsertUser(user);
}

import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getUserById } from "@/lib/db";
import { maybeResetCycle, remainingCredits } from "@/lib/entitlements";
import { hasStripe, hasVision, hasSupabase } from "@/lib/config";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ user: null });
  let user = await getUserById(session.id);
  if (!user) return NextResponse.json({ user: null });
  user = await maybeResetCycle(user);
  return NextResponse.json({
    user: {
      id: user.id,
      email: user.email,
      plan: user.plan,
      credits: user.credits,
      demoCredits: user.demoCredits,
      remaining: remainingCredits(user),
      displayName: user.displayName,
      hasStripeCustomer: Boolean(user.stripeCustomerId),
    },
    flags: { stripe: hasStripe(), vision: hasVision(), supabase: hasSupabase() },
  });
}

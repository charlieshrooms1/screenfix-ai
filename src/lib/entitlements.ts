import { hasStripe, PLAN_CREDITS } from "./config";
import { getUserById, upsertUser } from "./db";
import type { PlanId, UserRecord } from "./types";

export function remainingCredits(user: { credits: number; demoCredits: number }) {
  return user.credits + user.demoCredits;
}

export function canDiagnose(user: { credits: number; demoCredits: number }) {
  if (remainingCredits(user) > 0) return { ok: true as const, demo: user.credits <= 0 };
  if (!hasStripe()) {
    return remainingCredits(user) > 0
      ? { ok: true as const, demo: true }
      : { ok: false as const, reason: "demo_exhausted" as const };
  }
  return { ok: false as const, reason: "paywall" as const };
}

export async function consumeCredit(userId: string, demo: boolean) {
  const user = await getUserById(userId);
  if (!user) throw new Error("User not found");
  if (demo) {
    if (user.demoCredits > 0) user.demoCredits -= 1;
  } else {
    if (user.credits <= 0) {
      if (user.demoCredits > 0) user.demoCredits -= 1;
      else throw new Error("No credits remaining");
    } else {
      user.credits -= 1;
    }
  }
  await upsertUser(user);
  return user;
}

export async function refundCredit(userId: string, demo: boolean) {
  const user = await getUserById(userId);
  if (!user) return;
  if (demo) user.demoCredits += 1;
  else user.credits += 1;
  await upsertUser(user);
}

export async function grantPurchase(user: UserRecord, kind: string) {
  if (kind === "one_repair") {
    user.credits += PLAN_CREDITS.one_repair;
  } else if (kind === "personal" || kind === "business" || kind === "support") {
    user.plan = kind as PlanId;
    user.credits = PLAN_CREDITS[kind];
    const reset = new Date();
    reset.setMonth(reset.getMonth() + 1);
    user.creditsResetAt = reset.toISOString();
  }
  await upsertUser(user);
  return user;
}

export async function maybeResetCycle(user: UserRecord) {
  if (!user.creditsResetAt) return user;
  if (new Date(user.creditsResetAt).getTime() > Date.now()) return user;
  const amount = PLAN_CREDITS[user.plan];
  if (!amount) return user;
  user.credits = amount;
  const reset = new Date();
  reset.setMonth(reset.getMonth() + 1);
  user.creditsResetAt = reset.toISOString();
  await upsertUser(user);
  return user;
}

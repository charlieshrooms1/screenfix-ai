import path from "path";

export const APP_NAME = "ScreenFix AI";
export const APP_TAGLINE = "Show me what broke.";
export const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

export const ROOT_DIR = process.cwd();
export const DATA_DIR = path.join(ROOT_DIR, "data");
export const UPLOAD_DIR = path.join(ROOT_DIR, "uploads");
export const STORE_PATH = path.join(DATA_DIR, "store.json");
export const SECRET_PATH = path.join(DATA_DIR, ".auth-secret");

export const DEMO_CREDIT_GRANT = 1;
export const UPLOAD_TTL_MS = 60 * 60 * 1000;
export const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;
export const MAX_VIDEO_SECONDS = 45;

export const PLAN_CREDITS: Record<string, number> = {
  personal: 10,
  business: 100,
  support: 500,
  one_repair: 1,
};

export const PRICES = [
  {
    id: "one_repair",
    name: "One repair",
    price: "$7",
    period: "once",
    credits: 1,
    blurb: "A single diagnosis when you are stuck. No subscription.",
    envPrice: "STRIPE_PRICE_ONE_REPAIR",
    features: ["1 diagnosis credit", "Annotated screenshots", "Follow-up chat on that case"],
  },
  {
    id: "personal",
    name: "Personal",
    price: "$15",
    period: "/month",
    credits: 10,
    blurb: "For people who fix their own machines more than once.",
    envPrice: "STRIPE_PRICE_PERSONAL",
    featured: true,
    features: ["10 diagnoses / month", "Saved history", "Priority during peak hours"],
  },
  {
    id: "business",
    name: "Small business",
    price: "$79",
    period: "/month",
    credits: 100,
    blurb: "Shared inbox for a shop, studio, or IT-of-one.",
    envPrice: "STRIPE_PRICE_BUSINESS",
    features: ["100 diagnoses / month", "Shared history (stub)", "Exportable reports"],
  },
  {
    id: "support",
    name: "Support company",
    price: "$249",
    period: "/month",
    credits: 500,
    blurb: "For desks that already take screenshots all day.",
    envPrice: "STRIPE_PRICE_SUPPORT",
    features: ["500 diagnoses / month", "Team access (stub)", "Branded reports (stub)"],
  },
] as const;

export function hasOpenAI() {
  return Boolean(process.env.OPENAI_API_KEY);
}
export function hasAnthropic() {
  return Boolean(process.env.ANTHROPIC_API_KEY);
}
export function hasVision() {
  return hasOpenAI() || hasAnthropic();
}
export function hasStripe() {
  return Boolean(process.env.STRIPE_SECRET_KEY);
}
export function hasSupabase() {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY);
}
export function hasGoogle() {
  return Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
}
export function hasResend() {
  return Boolean(process.env.RESEND_API_KEY);
}
export function hasR2() {
  return Boolean(
    process.env.R2_ACCOUNT_ID &&
      process.env.R2_ACCESS_KEY_ID &&
      process.env.R2_SECRET_ACCESS_KEY &&
      process.env.R2_BUCKET,
  );
}

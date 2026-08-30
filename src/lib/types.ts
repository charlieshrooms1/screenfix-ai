export type PlanId = "free" | "personal" | "business" | "support";

export type Region = {
  x: number;
  y: number;
  w: number;
  h: number;
};

export type DiagnosisStep = {
  n: number;
  title: string;
  instruction: string;
  region?: Region;
  frameIndex?: number;
};

export type DiagnosisResult = {
  title: string;
  likelyCause: string;
  confidence: number;
  osClues: string[];
  appClues: string[];
  steps: DiagnosisStep[];
  safety: { allowed: boolean; reason: string };
  pii: { found: boolean; types: string[] };
  summary?: string;
};

export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
};

export type CaseRecord = {
  id: string;
  userId: string;
  question: string;
  status: "pending" | "ready" | "refused" | "setup" | "expired";
  createdAt: string;
  saved: boolean;
  expiresAt: string | null;
  demo: boolean;
  media: MediaFile[];
  diagnosis: DiagnosisResult | null;
  annotated: string[];
  chat: ChatMessage[];
  feedback: { rating: number | null; comment: string; refundRequested: boolean } | null;
};

export type MediaFile = {
  id: string;
  kind: "image" | "video" | "frame";
  filename: string;
  mime: string;
  originalName: string;
};

export type UserRecord = {
  id: string;
  email: string;
  passwordHash: string;
  createdAt: string;
  plan: PlanId;
  credits: number;
  demoCredits: number;
  stripeCustomerId: string | null;
  stripeSubscriptionId: string | null;
  creditsResetAt: string | null;
  displayName: string;
};

export type StoreShape = {
  users: UserRecord[];
  cases: CaseRecord[];
  events: { id: string; type: string; at: string; payload: Record<string, unknown> }[];
};

export type SessionUser = {
  id: string;
  email: string;
  plan: PlanId;
  credits: number;
  demoCredits: number;
  displayName: string;
  stripeCustomerId: string | null;
};

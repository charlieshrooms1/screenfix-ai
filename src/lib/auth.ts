import { cookies } from "next/headers";
import { createSecretKey, randomBytes, scrypt, timingSafeEqual } from "crypto";
import { promisify } from "util";
import { SignJWT, jwtVerify } from "jose";
import { promises as fs } from "fs";
import { createClient } from "@supabase/supabase-js";
import { DEMO_CREDIT_GRANT, SECRET_PATH, DATA_DIR, hasSupabase } from "./config";
import { getUserByEmail, getUserById, upsertUser } from "./db";
import type { SessionUser, UserRecord } from "./types";

const scryptAsync = promisify(scrypt);
const COOKIE = "sf_session";

async function getSecret() {
  if (process.env.AUTH_SECRET) return process.env.AUTH_SECRET;
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    return await fs.readFile(SECRET_PATH, "utf8");
  } catch {
    const secret = randomBytes(32).toString("hex");
    await fs.writeFile(SECRET_PATH, secret, { mode: 0o600 });
    return secret;
  }
}

async function key() {
  return createSecretKey(Buffer.from(await getSecret(), "utf8"));
}

export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const derived = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${salt}:${derived.toString("hex")}`;
}

export async function verifyPassword(password: string, stored: string) {
  const [salt, hex] = stored.split(":");
  if (!salt || !hex) return false;
  const derived = (await scryptAsync(password, salt, 64)) as Buffer;
  const a = Buffer.from(hex, "hex");
  if (a.length !== derived.length) return false;
  return timingSafeEqual(a, derived);
}

function toSession(user: UserRecord): SessionUser {
  return {
    id: user.id,
    email: user.email,
    plan: user.plan,
    credits: user.credits,
    demoCredits: user.demoCredits,
    displayName: user.displayName,
    stripeCustomerId: user.stripeCustomerId,
  };
}

export function newUser(email: string, passwordHash: string, id?: string): UserRecord {
  return {
    id: id || crypto.randomUUID(),
    email: email.toLowerCase(),
    passwordHash,
    createdAt: new Date().toISOString(),
    plan: "free",
    credits: 0,
    demoCredits: DEMO_CREDIT_GRANT,
    stripeCustomerId: null,
    stripeSubscriptionId: null,
    creditsResetAt: null,
    displayName: email.split("@")[0],
  };
}

async function setCookie(userId: string, email: string) {
  const token = await new SignJWT({ email })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(await key());
  const jar = await cookies();
  jar.set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function clearSession() {
  const jar = await cookies();
  jar.delete(COOKIE);
}

export async function getSession(): Promise<SessionUser | null> {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (!token) return null;

  if (hasSupabase() && token.startsWith("sb:")) {
    const supabase = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_ANON_KEY!);
    const { data } = await supabase.auth.getUser(token.slice(3));
    if (!data.user?.email) return null;
    let user = await getUserByEmail(data.user.email);
    if (!user) {
      user = newUser(data.user.email, "supabase", data.user.id);
      await upsertUser(user);
    }
    return toSession(user);
  }

  try {
    const { payload } = await jwtVerify(token, await key());
    const id = String(payload.sub || "");
    const user = await getUserById(id);
    return user ? toSession(user) : null;
  } catch {
    return null;
  }
}

export async function registerLocal(email: string, password: string) {
  const existing = await getUserByEmail(email);
  if (existing) throw new Error("An account with that email already exists.");
  const user = newUser(email, await hashPassword(password));
  await upsertUser(user);
  await setCookie(user.id, user.email);
  return toSession(user);
}

export async function loginLocal(email: string, password: string) {
  const user = await getUserByEmail(email);
  if (!user) throw new Error("Invalid email or password.");
  if (user.passwordHash === "supabase" || user.passwordHash.startsWith("sso:")) {
    throw new Error("This account uses Google or hosted auth. Continue with Google instead.");
  }
  const ok = await verifyPassword(password, user.passwordHash);
  if (!ok) throw new Error("Invalid email or password.");
  await setCookie(user.id, user.email);
  return toSession(user);
}

export async function registerWithSupabase(email: string, password: string) {
  const supabase = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_ANON_KEY!);
  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) throw new Error(error.message);
  if (!data.user) throw new Error("Sign up did not return a user.");
  let user = await getUserByEmail(email);
  if (!user) {
    user = newUser(email, "supabase", data.user.id);
    await upsertUser(user);
  }
  const access = data.session?.access_token;
  if (access) {
    const jar = await cookies();
    jar.set(COOKIE, `sb:${access}`, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
  }
  return toSession(user);
}

export async function loginWithSupabase(email: string, password: string) {
  const supabase = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_ANON_KEY!);
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw new Error(error.message);
  if (!data.user?.email || !data.session) throw new Error("Sign in failed.");
  let user = await getUserByEmail(data.user.email);
  if (!user) {
    user = newUser(data.user.email, "supabase", data.user.id);
    await upsertUser(user);
  }
  const jar = await cookies();
  jar.set(COOKIE, `sb:${data.session.access_token}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return toSession(user);
}

export async function signup(email: string, password: string) {
  if (hasSupabase()) return registerWithSupabase(email, password);
  return registerLocal(email, password);
}

export async function login(email: string, password: string) {
  if (hasSupabase()) return loginWithSupabase(email, password);
  return loginLocal(email, password);
}

export async function requireSession() {
  const session = await getSession();
  if (!session) {
    const err = new Error("Unauthorized");
    (err as Error & { status: number }).status = 401;
    throw err;
  }
  return session;
}

export async function loginWithGoogle(profile: { email: string; name?: string; sub: string }) {
  const email = profile.email.toLowerCase().trim();
  if (!email.includes("@")) throw new Error("Google did not return an email.");
  let user = await getUserByEmail(email);
  if (!user) {
    user = newUser(email, "sso:google", `google:${profile.sub}`);
    if (profile.name) user.displayName = profile.name.split(" ")[0] || profile.name;
    await upsertUser(user);
  }
  await setCookie(user.id, user.email);
  return toSession(user);
}


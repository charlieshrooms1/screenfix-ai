import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { APP_URL, hasGoogle } from "@/lib/config";
import { loginWithGoogle } from "@/lib/auth";

function originOf(req: Request) {
  const url = new URL(req.url);
  const host = req.headers.get("x-forwarded-host")?.split(",")[0].trim();
  const proto = req.headers.get("x-forwarded-proto") || url.protocol.replace(":", "");
  if (host) return `${proto}://${host}`;
  return APP_URL || url.origin;
}

function fail(origin: string, message: string) {
  return NextResponse.redirect(`${origin}/login?error=${encodeURIComponent(message)}`);
}

export async function GET(req: Request) {
  const origin = originOf(req);
  if (!hasGoogle()) return fail(origin, "Google sign-in is not configured yet.");

  const url = new URL(req.url);
  const err = url.searchParams.get("error");
  if (err) return fail(origin, "Google sign-in was cancelled.");

  const code = url.searchParams.get("code") || "";
  const state = url.searchParams.get("state") || "";
  const jar = await cookies();
  const expected = jar.get("sf_oauth_state")?.value || "";
  jar.delete("sf_oauth_state");
  if (!code || !state || !expected || state !== expected) {
    return fail(origin, "Google sign-in expired. Try again.");
  }

  let next = "/app";
  const encodedNext = state.split(".").slice(1).join(".");
  if (encodedNext) {
    try {
      const decoded = Buffer.from(encodedNext, "base64url").toString("utf8");
      if (decoded.startsWith("/") && !decoded.startsWith("//")) next = decoded;
    } catch {
      next = "/app";
    }
  }

  const redirectUri = `${origin}/api/auth/callback`;
  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: process.env.GOOGLE_CLIENT_ID!,
      client_secret: process.env.GOOGLE_CLIENT_SECRET!,
      redirect_uri: redirectUri,
      grant_type: "authorization_code",
    }),
  });
  const token = await tokenRes.json().catch(() => null);
  if (!tokenRes.ok || !token?.access_token) {
    return fail(origin, "Google did not return a session. Try again.");
  }

  const infoRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
    headers: { Authorization: `Bearer ${token.access_token}` },
  });
  const info = await infoRes.json().catch(() => null);
  if (!infoRes.ok || !info?.email || info.email_verified === false) {
    return fail(origin, "Google did not share a verified email.");
  }

  try {
    await loginWithGoogle({
      email: String(info.email),
      name: info.given_name ? String(info.given_name) : info.name ? String(info.name) : undefined,
      sub: String(info.sub || info.email),
    });
  } catch (e) {
    return fail(origin, e instanceof Error ? e.message : "Could not finish Google sign-in.");
  }

  return NextResponse.redirect(`${origin}${next}`);
}

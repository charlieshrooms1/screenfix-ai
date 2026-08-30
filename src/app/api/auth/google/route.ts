import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { randomBytes } from "crypto";
import { APP_URL, hasGoogle } from "@/lib/config";

function originOf(req: Request) {
  const url = new URL(req.url);
  const host = req.headers.get("x-forwarded-host")?.split(",")[0].trim();
  const proto = req.headers.get("x-forwarded-proto") || url.protocol.replace(":", "");
  if (host) return `${proto}://${host}`;
  return APP_URL || url.origin;
}

export async function GET(req: Request) {
  if (!hasGoogle()) {
    const origin = originOf(req);
    return NextResponse.redirect(
      `${origin}/login?error=${encodeURIComponent("Google sign-in is not configured yet.")}`,
    );
  }
  const origin = originOf(req);
  const next = new URL(req.url).searchParams.get("next") || "/app";
  const state = `${randomBytes(16).toString("hex")}.${Buffer.from(next).toString("base64url")}`;
  const jar = await cookies();
  jar.set("sf_oauth_state", state, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 600,
  });
  const redirectUri = `${origin}/api/auth/callback`;
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.searchParams.set("client_id", process.env.GOOGLE_CLIENT_ID!);
  url.searchParams.set("redirect_uri", redirectUri);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("scope", "openid email profile");
  url.searchParams.set("state", state);
  url.searchParams.set("prompt", "select_account");
  return NextResponse.redirect(url);
}

import { NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import { getCase, upsertCase } from "@/lib/db";

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  let session;
  try {
    session = await requireSession();
  } catch {
    return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  }
  const record = await getCase(id);
  if (!record || record.userId !== session.id) {
    return NextResponse.json({ error: "Case not found." }, { status: 404 });
  }
  return NextResponse.json({ case: record });
}

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  let session;
  try {
    session = await requireSession();
  } catch {
    return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  }
  const record = await getCase(id);
  if (!record || record.userId !== session.id) {
    return NextResponse.json({ error: "Case not found." }, { status: 404 });
  }
  const body = await req.json().catch(() => null);
  if (body?.save === true) {
    record.saved = true;
    record.expiresAt = null;
  }
  await upsertCase(record);
  return NextResponse.json({ case: record });
}

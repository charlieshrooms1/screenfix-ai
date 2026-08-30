import { NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import { getCase, upsertCase, logEvent } from "@/lib/db";
import { refundRequestEmail } from "@/lib/email";

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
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
  const rating = Number(body?.rating || 0);
  const comment = String(body?.comment || "").slice(0, 2000);
  const refundRequested = Boolean(body?.refundRequested);
  record.feedback = {
    rating: rating >= 1 && rating <= 5 ? rating : null,
    comment,
    refundRequested,
  };
  await upsertCase(record);
  await logEvent("feedback", { caseId: id, rating, refundRequested });
  if (refundRequested) {
    await refundRequestEmail(session.email, id, comment);
  }
  return NextResponse.json({ ok: true, feedback: record.feedback });
}

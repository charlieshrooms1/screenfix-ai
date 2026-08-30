import { NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import { getCase, upsertCase } from "@/lib/db";
import { followUpChat } from "@/lib/vision";
import { hasVision } from "@/lib/config";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export async function POST(req: Request) {
  const limited = rateLimit(`chat:${clientIp(req)}`, 30, 60 * 60 * 1000);
  if (!limited.ok) return NextResponse.json({ error: "Chat rate limit reached." }, { status: 429 });
  let session;
  try {
    session = await requireSession();
  } catch {
    return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  }
  const body = await req.json().catch(() => null);
  const caseId = String(body?.caseId || "");
  const message = String(body?.message || "").trim().slice(0, 2000);
  if (!message) return NextResponse.json({ error: "Type a follow-up question." }, { status: 400 });
  const record = await getCase(caseId);
  if (!record || record.userId !== session.id) {
    return NextResponse.json({ error: "Case not found." }, { status: 404 });
  }
  if (!record.diagnosis || record.status !== "ready") {
    return NextResponse.json({ error: "Chat is available after a completed diagnosis." }, { status: 400 });
  }
  if (!hasVision()) {
    return NextResponse.json({ error: "Add OPENAI_API_KEY or ANTHROPIC_API_KEY to use follow-up chat." }, { status: 503 });
  }
  record.chat.push({
    id: crypto.randomUUID(),
    role: "user",
    content: message,
    createdAt: new Date().toISOString(),
  });
  try {
    const reply = await followUpChat(
      record.diagnosis,
      record.chat.map((m) => ({ role: m.role, content: m.content })),
      message,
    );
    record.chat.push({
      id: crypto.randomUUID(),
      role: "assistant",
      content: reply,
      createdAt: new Date().toISOString(),
    });
    await upsertCase(record);
    return NextResponse.json({ messages: record.chat });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Chat failed." }, { status: 500 });
  }
}

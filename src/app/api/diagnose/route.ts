import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { requireSession } from "@/lib/auth";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { getCase, getUserById, upsertCase, logEvent } from "@/lib/db";
import { canDiagnose, consumeCredit, refundCredit } from "@/lib/entitlements";
import { hasStripe, hasVision, UPLOAD_DIR } from "@/lib/config";
import { extractFrames } from "@/lib/media";
import { diagnoseWithVision } from "@/lib/vision";
import { annotateAll } from "@/lib/annotate";
import { detectPii, mergePii } from "@/lib/pii";
import type { MediaFile } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: Request) {
  const limited = rateLimit(`diagnose:${clientIp(req)}`, 8, 60 * 60 * 1000);
  if (!limited.ok) {
    return NextResponse.json({ error: "Diagnosis rate limit reached." }, { status: 429 });
  }

  let session;
  try {
    session = await requireSession();
  } catch {
    return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const caseId = String(body?.caseId || "");
  const record = await getCase(caseId);
  if (!record || record.userId !== session.id) {
    return NextResponse.json({ error: "Case not found." }, { status: 404 });
  }

  const user = await getUserById(session.id);
  if (!user) return NextResponse.json({ error: "Account missing." }, { status: 401 });

  const access = canDiagnose(user);
  if (!access.ok) {
    if (access.reason === "paywall") {
      return NextResponse.json({ error: "No credits remaining.", code: "PAYWALL" }, { status: 402 });
    }
    return NextResponse.json(
      {
        error: "Demo diagnoses are used up. Add Stripe keys to accept payment, or grant yourself credits in data/store.json.",
        code: "DEMO_EXHAUSTED",
      },
      { status: 402 },
    );
  }

  if (!hasVision()) {
    record.status = "setup";
    record.demo = true;
    await upsertCase(record);
    return NextResponse.json({
      code: "NO_VISION_KEY",
      error: "Add OPENAI_API_KEY (or ANTHROPIC_API_KEY) to diagnose real screenshots. Seeded examples on /examples still work.",
      caseId,
    }, { status: 503 });
  }

  const demo = access.demo;
  try {
    await consumeCredit(user.id, demo);
  } catch {
    return NextResponse.json({ error: "No credits remaining.", code: "PAYWALL" }, { status: 402 });
  }

  try {
    const media: MediaFile[] = [...record.media];
    for (const m of [...media]) {
      if (m.kind !== "video") continue;
      const extracted = await extractFrames(record.id, m.filename);
      if (extracted.error && !extracted.frames.length) {
        await refundCredit(user.id, demo);
        record.status = "pending";
        await upsertCase(record);
        return NextResponse.json({ error: extracted.error }, { status: 400 });
      }
      for (const frame of extracted.frames) {
        media.push({
          id: crypto.randomUUID(),
          kind: "frame",
          filename: frame,
          mime: "image/jpeg",
          originalName: frame,
        });
      }
    }
    record.media = media;

    const images = media.filter((m) => m.kind === "image" || m.kind === "frame");
    if (!images.length) {
      await refundCredit(user.id, demo);
      return NextResponse.json({ error: "Need a screenshot, or a video ffmpeg can decode." }, { status: 400 });
    }

    const visionImages = [];
    for (const img of images.slice(0, 6)) {
      const buf = await fs.readFile(path.join(UPLOAD_DIR, record.id, img.filename));
      visionImages.push({ mime: img.mime || "image/jpeg", base64: buf.toString("base64") });
    }

    const diagnosis = await diagnoseWithVision(visionImages, record.question || "");
    const textBlob = [
      diagnosis.title,
      diagnosis.likelyCause,
      ...diagnosis.steps.map((s) => s.instruction),
      record.question,
    ].join("\n");
    diagnosis.pii = mergePii(detectPii(textBlob), diagnosis.pii);

    if (diagnosis.pii.found && diagnosis.pii.types.some((t) => t === "ssn" || t === "card" || t === "government_id")) {
      diagnosis.safety = {
        allowed: false,
        reason: `This screenshot looks like it contains ${diagnosis.pii.types.join(", ")}. Redact that and upload again. We did not keep a repair for this file.`,
      };
    }

    if (!diagnosis.safety.allowed) {
      await refundCredit(user.id, demo);
      record.diagnosis = diagnosis;
      record.status = "refused";
      record.demo = demo;
      await upsertCase(record);
      await logEvent("diagnose.refused", { caseId, reason: diagnosis.safety.reason });
      return NextResponse.json({ case: record });
    }

    const annotated = await annotateAll(record.id, images, diagnosis.steps);
    record.annotated = annotated;
    record.diagnosis = diagnosis;
    record.status = "ready";
    record.demo = demo || !hasStripe();
    record.expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString();
    await upsertCase(record);
    await logEvent("diagnose.ok", { caseId, demo: record.demo, title: diagnosis.title });
    return NextResponse.json({ case: record });
  } catch (err) {
    await refundCredit(user.id, demo);
    const message = err instanceof Error ? err.message : "Diagnosis failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

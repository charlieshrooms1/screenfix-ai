import { NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { MAX_UPLOAD_BYTES } from "@/lib/config";
import { saveBuffer } from "@/lib/storage";
import { upsertCase } from "@/lib/db";
import type { CaseRecord, MediaFile } from "@/lib/types";

const ALLOWED: Record<string, "image" | "video"> = {
  "image/png": "image",
  "image/jpeg": "image",
  "image/jpg": "image",
  "image/webp": "image",
  "video/mp4": "video",
  "video/webm": "video",
};

export async function POST(req: Request) {
  const limited = rateLimit(`upload:${clientIp(req)}`, 20, 60 * 60 * 1000);
  if (!limited.ok) {
    return NextResponse.json({ error: "Upload rate limit reached. Try again later." }, { status: 429 });
  }
  let session;
  try {
    session = await requireSession();
  } catch {
    return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  }

  const form = await req.formData();
  const file = form.get("file");
  const question = String(form.get("question") || "").slice(0, 500);
  const caseId = String(form.get("caseId") || crypto.randomUUID());
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Choose a PNG, JPG, WEBP, MP4, or WEBM file." }, { status: 400 });
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return NextResponse.json({ error: "File is over 25 MB." }, { status: 400 });
  }
  const mime = file.type || "application/octet-stream";
  const kind = ALLOWED[mime];
  if (!kind) {
    return NextResponse.json({ error: "Only png, jpg, webp, mp4, and webm are accepted." }, { status: 400 });
  }
  const ext = kind === "video" ? (mime.includes("webm") ? "webm" : "mp4") : mime.split("/")[1].replace("jpeg", "jpg");
  const filename = `upload-${crypto.randomUUID().slice(0, 8)}.${ext}`;
  const buf = Buffer.from(await file.arrayBuffer());
  await saveBuffer(caseId, filename, buf, mime);

  const media: MediaFile = {
    id: crypto.randomUUID(),
    kind,
    filename,
    mime,
    originalName: file.name,
  };

  const record: CaseRecord = {
    id: caseId,
    userId: session.id,
    question,
    status: "pending",
    createdAt: new Date().toISOString(),
    saved: false,
    expiresAt: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
    demo: false,
    media: [media],
    diagnosis: null,
    annotated: [],
    chat: [],
    feedback: null,
  };
  await upsertCase(record);
  return NextResponse.json({ caseId, media });
}

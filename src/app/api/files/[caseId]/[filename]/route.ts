import { NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import { getCase } from "@/lib/db";
import { readBuffer } from "@/lib/storage";

const MIME: Record<string, string> = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
  mp4: "video/mp4",
  webm: "video/webm",
};

export async function GET(_req: Request, ctx: { params: Promise<{ caseId: string; filename: string }> }) {
  const { caseId, filename } = await ctx.params;
  if (filename.includes("..") || filename.includes("/")) {
    return NextResponse.json({ error: "Bad path" }, { status: 400 });
  }
  let session;
  try {
    session = await requireSession();
  } catch {
    return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  }
  const record = await getCase(caseId);
  if (!record || record.userId !== session.id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  try {
    const buf = await readBuffer(`${caseId}/${filename}`);
    const ext = filename.split(".").pop() || "jpg";
    return new NextResponse(new Uint8Array(buf), {
      headers: {
        "Content-Type": MIME[ext] || "application/octet-stream",
        "Cache-Control": "private, max-age=3600",
      },
    });
  } catch {
    return NextResponse.json({ error: "Missing file" }, { status: 404 });
  }
}

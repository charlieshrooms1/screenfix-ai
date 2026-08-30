import { promises as fs } from "fs";
import path from "path";
import { S3Client, PutObjectCommand, DeleteObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";
import { hasR2, UPLOAD_DIR } from "./config";

function r2() {
  const account = process.env.R2_ACCOUNT_ID!;
  return new S3Client({
    region: "auto",
    endpoint: `https://${account}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: process.env.R2_ACCESS_KEY_ID!,
      secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
    },
  });
}

async function writeLocal(caseId: string, filename: string, data: Buffer) {
  const dir = path.join(UPLOAD_DIR, caseId);
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, filename), data);
}

export async function saveBuffer(caseId: string, filename: string, data: Buffer, mime: string) {
  const rel = `${caseId}/${filename}`;
  await writeLocal(caseId, filename, data);
  if (hasR2()) {
    await r2().send(
      new PutObjectCommand({
        Bucket: process.env.R2_BUCKET!,
        Key: rel,
        Body: data,
        ContentType: mime,
      }),
    );
  }
  return rel;
}

export async function readBuffer(rel: string) {
  try {
    return await fs.readFile(path.join(UPLOAD_DIR, rel));
  } catch {
    if (!hasR2()) throw new Error("Missing file");
    const out = await r2().send(
      new GetObjectCommand({ Bucket: process.env.R2_BUCKET!, Key: rel }),
    );
    const bytes = await out.Body?.transformToByteArray();
    if (!bytes) throw new Error("Missing object");
    return Buffer.from(bytes);
  }
}

export async function deletePrefix(caseId: string) {
  await fs.rm(path.join(UPLOAD_DIR, caseId), { recursive: true, force: true });
}

export async function deleteKey(rel: string) {
  await fs.rm(path.join(UPLOAD_DIR, rel), { force: true });
  if (hasR2()) {
    await r2().send(new DeleteObjectCommand({ Bucket: process.env.R2_BUCKET!, Key: rel }));
  }
}

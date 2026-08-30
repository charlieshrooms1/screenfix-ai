import sharp from "sharp";
import { promises as fs } from "fs";
import path from "path";
import { UPLOAD_DIR } from "./config";
import type { DiagnosisStep } from "./types";

function svgOverlay(width: number, height: number, steps: DiagnosisStep[]) {
  const boxes = steps
    .filter((s) => s.region)
    .map((s) => {
      const r = s.region!;
      const x = Math.round(r.x * width);
      const y = Math.round(r.y * height);
      const w = Math.max(8, Math.round(r.w * width));
      const h = Math.max(8, Math.round(r.h * height));
      const labelW = 28;
      const labelH = 22;
      return `
        <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#c4622d" stroke-width="3"/>
        <rect x="${x}" y="${Math.max(0, y - labelH)}" width="${labelW}" height="${labelH}" fill="#c4622d"/>
        <text x="${x + 14}" y="${Math.max(0, y - labelH) + 16}" text-anchor="middle" font-family="IBM Plex Mono, ui-monospace, monospace" font-size="13" font-weight="700" fill="#f3efe6">${s.n}</text>
      `;
    })
    .join("");
  return Buffer.from(
    `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">${boxes}</svg>`,
  );
}

export async function annotateImage(caseId: string, filename: string, steps: DiagnosisStep[]) {
  const input = path.join(UPLOAD_DIR, caseId, filename);
  const image = sharp(input);
  const meta = await image.metadata();
  const width = meta.width || 1280;
  const height = meta.height || 720;
  const outName = filename.replace(/(\.[a-z0-9]+)$/i, "-annotated$1").replace(/-annotated-annotated/, "-annotated");
  const dest = path.join(UPLOAD_DIR, caseId, outName);
  const relevant = steps.filter((s) => s.region);
  if (!relevant.length) {
    await fs.copyFile(input, dest);
    return outName;
  }
  await image
    .composite([{ input: svgOverlay(width, height, relevant), top: 0, left: 0 }])
    .jpeg({ quality: 88 })
    .toFile(dest);
  return outName;
}

export async function annotateAll(
  caseId: string,
  files: { filename: string; kind: string }[],
  steps: DiagnosisStep[],
) {
  const images = files.filter((f) => f.kind === "image" || f.kind === "frame");
  const out: string[] = [];
  for (let i = 0; i < images.length; i++) {
    const forFrame = steps.filter((s) => s.frameIndex === undefined || s.frameIndex === i);
    const name = await annotateImage(caseId, images[i].filename, forFrame.length ? forFrame : steps);
    out.push(name);
  }
  return out;
}

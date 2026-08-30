import { spawn } from "child_process";
import { promises as fs } from "fs";
import path from "path";
import { UPLOAD_DIR, MAX_VIDEO_SECONDS } from "./config";

export function ffmpegAvailable() {
  return new Promise<boolean>((resolve) => {
    const child = spawn("ffmpeg", ["-version"]);
    child.on("error", () => resolve(false));
    child.on("close", (code) => resolve(code === 0));
  });
}

function run(cmd: string, args: string[]) {
  return new Promise<{ stdout: string; stderr: string }>((resolve, reject) => {
    const child = spawn(cmd, args, { stdio: ["ignore", "pipe", "pipe"] });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (d) => (stdout += d.toString()));
    child.stderr.on("data", (d) => (stderr += d.toString()));
    child.on("error", reject);
    child.on("close", (code) => {
      if (code === 0) resolve({ stdout, stderr });
      else reject(new Error(stderr || `${cmd} exited ${code}`));
    });
  });
}

export async function videoDuration(filePath: string) {
  try {
    const { stdout } = await run("ffprobe", [
      "-v",
      "error",
      "-show_entries",
      "format=duration",
      "-of",
      "default=noprint_wrappers=1:nokey=1",
      filePath,
    ]);
    return Number(stdout.trim());
  } catch {
    return null;
  }
}

export async function extractFrames(caseId: string, videoFilename: string, count = 5) {
  const input = path.join(UPLOAD_DIR, caseId, videoFilename);
  const available = await ffmpegAvailable();
  if (!available) {
    return { frames: [] as string[], error: "ffmpeg is not installed. Video diagnosis is disabled; upload a screenshot instead." };
  }
  const duration = await videoDuration(input);
  if (duration && duration > MAX_VIDEO_SECONDS) {
    return { frames: [] as string[], error: `Video is ${Math.round(duration)}s. Keep recordings under ${MAX_VIDEO_SECONDS} seconds.` };
  }
  const outPattern = path.join(UPLOAD_DIR, caseId, "frame-%02d.jpg");
  const fps = duration && duration > 0 ? Math.max(count / duration, 0.2) : 0.5;
  try {
    await run("ffmpeg", [
      "-y",
      "-i",
      input,
      "-vf",
      `fps=${fps},scale='min(1280,iw)':-1`,
      "-frames:v",
      String(count),
      outPattern,
    ]);
  } catch (err) {
    return { frames: [] as string[], error: err instanceof Error ? err.message : "Could not extract frames." };
  }
  const files = (await fs.readdir(path.join(UPLOAD_DIR, caseId)))
    .filter((f) => f.startsWith("frame-") && f.endsWith(".jpg"))
    .sort();
  return { frames: files, error: null as string | null };
}

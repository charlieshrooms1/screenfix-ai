import OpenAI from "openai";
import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { hasAnthropic, hasOpenAI } from "./config";
import type { DiagnosisResult } from "./types";

const RegionSchema = z.object({
  x: z.number(),
  y: z.number(),
  w: z.number(),
  h: z.number(),
});

const DiagnosisSchema = z.object({
  title: z.string(),
  likelyCause: z.string(),
  confidence: z.number(),
  osClues: z.array(z.string()).default([]),
  appClues: z.array(z.string()).default([]),
  steps: z
    .array(
      z.object({
        n: z.number(),
        title: z.string(),
        instruction: z.string(),
        region: RegionSchema.optional(),
        frameIndex: z.number().optional(),
      }),
    )
    .default([]),
  safety: z.object({
    allowed: z.boolean(),
    reason: z.string(),
  }),
  pii: z.object({
    found: z.boolean(),
    types: z.array(z.string()).default([]),
  }),
  summary: z.string().optional(),
});

const SYSTEM = `You are ScreenFix AI, a careful computer-repair assistant.
Someone will show you a screenshot or frames from a short screen recording of a Windows, website, or software problem.

Return ONLY valid JSON matching this shape:
{
  "title": "short problem title",
  "likelyCause": "one paragraph",
  "confidence": 0.0-1.0,
  "osClues": ["Windows 11", ...],
  "appClues": ["Chrome", ...],
  "steps": [
    {
      "n": 1,
      "title": "short",
      "instruction": "what to click or type, concrete, numbered-action style",
      "region": {"x":0.0,"y":0.0,"w":0.2,"h":0.1},
      "frameIndex": 0
    }
  ],
  "safety": {"allowed": true, "reason": ""},
  "pii": {"found": false, "types": []},
  "summary": "one sentence"
}

Rules:
- Scope IN: Windows problems, website/software errors, install failures, confusing settings, "what do I click next?"
- Scope OUT: financial-account takeovers, identity-verification bypasses, password/credential theft, malware weaponization, dangerous system modifications (disk wipe, disabling security to hide activity). If out of scope, set safety.allowed=false and explain. Do not invent a repair.
- Regions are normalized 0-1 relative to the image they refer to. Only include a region when you can see the control.
- If you are guessing, lower confidence below 0.45 and say what you would need to be sure.
- Flag passwords, SSNs, payment cards, government IDs in pii.types. Do not repeat secret values in the JSON.
- Never claim you clicked anything. You only advise the human.
- Prefer 3-8 steps. Be specific: menu names, button labels, exact error codes you can read.`;

function parseJson(text: string): unknown {
  const trimmed = text.trim();
  const fence = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/);
  const raw = fence ? fence[1] : trimmed;
  return JSON.parse(raw);
}

function normalize(parsed: unknown): DiagnosisResult {
  const result = DiagnosisSchema.safeParse(parsed);
  if (!result.success) {
    throw new Error("Model returned JSON that did not match the diagnosis schema.");
  }
  const data = result.data;
  data.confidence = Math.min(1, Math.max(0, data.confidence));
  for (const step of data.steps) {
    if (step.region) {
      step.region.x = clamp01(step.region.x);
      step.region.y = clamp01(step.region.y);
      step.region.w = clamp01(step.region.w);
      step.region.h = clamp01(step.region.h);
    }
  }
  return data;
}

function clamp01(n: number) {
  if (Number.isNaN(n)) return 0;
  return Math.min(1, Math.max(0, n));
}

export type VisionImage = { mime: string; base64: string };

export async function diagnoseWithVision(images: VisionImage[], question: string): Promise<DiagnosisResult> {
  if (!images.length) throw new Error("No images to diagnose.");
  if (hasOpenAI()) return diagnoseOpenAI(images, question);
  if (hasAnthropic()) return diagnoseAnthropic(images, question);
  throw new Error("NO_VISION_KEY");
}

async function diagnoseOpenAI(images: VisionImage[], question: string) {
  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const content: OpenAI.Chat.ChatCompletionContentPart[] = [
    {
      type: "text",
      text: question
        ? `User question: ${question}\nDiagnose the screenshot/frames.`
        : "Diagnose the screenshot/frames. Infer the problem from what you see.",
    },
    ...images.slice(0, 6).map((img) => ({
      type: "image_url" as const,
      image_url: { url: `data:${img.mime};base64,${img.base64}` },
    })),
  ];
  const response = await client.chat.completions.create({
    model: process.env.OPENAI_VISION_MODEL || "gpt-4o",
    temperature: 0.2,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: SYSTEM },
      { role: "user", content },
    ],
  });
  const text = response.choices[0]?.message?.content || "{}";
  return normalize(parseJson(text));
}

async function diagnoseAnthropic(images: VisionImage[], question: string) {
  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  const content: Anthropic.ContentBlockParam[] = images.slice(0, 6).map((img) => ({
    type: "image",
    source: {
      type: "base64",
      media_type: (img.mime as "image/jpeg" | "image/png" | "image/gif" | "image/webp") || "image/jpeg",
      data: img.base64,
    },
  }));
  content.push({
    type: "text",
    text: question
      ? `User question: ${question}\nDiagnose the screenshot/frames. Reply with JSON only.`
      : "Diagnose the screenshot/frames. Reply with JSON only.",
  });
  const response = await client.messages.create({
    model: process.env.ANTHROPIC_VISION_MODEL || "claude-sonnet-4-20250514",
    max_tokens: 2000,
    system: SYSTEM,
    messages: [{ role: "user", content }],
  });
  const text = response.content.map((b) => (b.type === "text" ? b.text : "")).join("\n");
  return normalize(parseJson(text));
}

export async function followUpChat(
  diagnosis: DiagnosisResult,
  history: { role: "user" | "assistant"; content: string }[],
  message: string,
) {
  const context = `You are ScreenFix AI continuing a repair case.
Title: ${diagnosis.title}
Cause: ${diagnosis.likelyCause}
Steps: ${diagnosis.steps.map((s) => `${s.n}. ${s.title}: ${s.instruction}`).join("\n")}
Stay in scope. If the user asks for something dangerous or out of scope, refuse.
Be concise and concrete.`;

  if (hasOpenAI()) {
    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const response = await client.chat.completions.create({
      model: process.env.OPENAI_VISION_MODEL || "gpt-4o",
      temperature: 0.3,
      messages: [
        { role: "system", content: context },
        ...history.map((m) => ({ role: m.role as "user" | "assistant", content: m.content })),
        { role: "user", content: message },
      ],
    });
    return response.choices[0]?.message?.content || "I could not produce a reply.";
  }
  if (hasAnthropic()) {
    const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
    const response = await client.messages.create({
      model: process.env.ANTHROPIC_VISION_MODEL || "claude-sonnet-4-20250514",
      max_tokens: 800,
      system: context,
      messages: [
        ...history.map((m) => ({
          role: m.role as "user" | "assistant",
          content: m.content,
        })),
        { role: "user", content: message },
      ],
    });
    return response.content.map((b) => (b.type === "text" ? b.text : "")).join("\n");
  }
  throw new Error("NO_VISION_KEY");
}

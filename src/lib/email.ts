import { Resend } from "resend";
import { hasResend, APP_NAME } from "./config";

export async function sendMail(to: string, subject: string, html: string) {
  if (!hasResend()) {
    console.log(`[email:console] to=${to} subject=${subject}\n${html}`);
    return { ok: true, via: "console" as const };
  }
  const resend = new Resend(process.env.RESEND_API_KEY);
  const from = process.env.RESEND_FROM || `${APP_NAME} <noreply@localhost>`;
  await resend.emails.send({ from, to, subject, html });
  return { ok: true, via: "resend" as const };
}

export function refundRequestEmail(email: string, caseId: string, comment: string) {
  return sendMail(
    process.env.SUPPORT_INBOX || email,
    `Refund request · ${caseId}`,
    `<p>${email} requested a refund on case <code>${caseId}</code>.</p><p>${comment || "(no comment)"}</p>`,
  );
}

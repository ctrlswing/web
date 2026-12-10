// Minimal Resend HTTP client (no extra dependency). Never fakes success when unconfigured.

const RESEND_URL = "https://api.resend.com/emails";

export type SendEmailParams = {
  to: string | string[];
  subject: string;
  text: string;
  replyTo?: string;
};

export type SendEmailResult =
  | { ok: true; id: string }
  | { ok: false; reason: "unconfigured" | "error"; status?: number };

export async function sendEmail({ to, subject, text, replyTo }: SendEmailParams): Promise<SendEmailResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    return { ok: false, reason: "unconfigured" };
  }

  const from = process.env.RESEND_FROM_EMAIL?.trim() || "Jackson <jackson@ctrlswing.com>";
  const res = await fetch(RESEND_URL, {
    method: "POST",
    headers: {
      authorization: `Bearer ${apiKey}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: Array.isArray(to) ? to : [to],
      subject,
      text,
      ...(replyTo ? { reply_to: replyTo } : {}),
    }),
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    console.error("[resend] Email send failed:", res.status, detail.slice(0, 300));
    return { ok: false, reason: "error", status: res.status };
  }

  const data = (await res.json().catch(() => ({}))) as { id?: string };
  return { ok: true, id: data.id ?? "" };
}

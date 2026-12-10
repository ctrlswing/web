import { NextResponse } from "next/server";
import { buildIntakeEmail, getAuditConfig, type IntakeSubmission } from "@/lib/audit";
import { sendEmail } from "@/lib/resend";

// Handles Search ads audit intake submissions from /work/intake and emails them via Resend.
// Accepts JSON from IntakeForm or a plain HTML form POST when JavaScript is off.
// Never fakes success when RESEND_API_KEY is unset.

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_REQUESTS = 5;
const rateBuckets = new Map<string, number[]>();

function isRateLimited(req: Request): boolean {
  const forwarded = req.headers.get("x-forwarded-for");
  const ip = (forwarded?.split(",")[0] || req.headers.get("x-real-ip") || "unknown").trim();
  const now = Date.now();
  const recent = (rateBuckets.get(ip) ?? []).filter((ts) => now - ts < RATE_WINDOW_MS);
  if (recent.length >= RATE_MAX_REQUESTS) {
    rateBuckets.set(ip, recent);
    return true;
  }
  recent.push(now);
  rateBuckets.set(ip, recent);
  if (rateBuckets.size > 1000) {
    for (const [key, timestamps] of rateBuckets) {
      if (timestamps.every((ts) => now - ts >= RATE_WINDOW_MS)) {
        rateBuckets.delete(key);
      }
    }
  }
  return false;
}

const clean = (value: unknown, max: number) => String(value ?? "").trim().slice(0, max);

async function parseSubmission(req: Request, isJson: boolean): Promise<IntakeSubmission | null> {
  try {
    const read = isJson
      ? (() => {
          const promise = req.json() as Promise<Record<string, unknown>>;
          return async (key: string) => (await promise)?.[key];
        })()
      : (() => {
          const promise = req.formData();
          return async (key: string) => (await promise).get(key);
        })();

    return {
      name: clean(await read("name"), 200),
      email: clean(await read("email"), 254).toLowerCase(),
      siteUrl: clean(await read("siteUrl"), 300),
      googleAdsCid: clean(await read("googleAdsCid"), 100),
      monthlySpend: clean(await read("monthlySpend"), 300),
      mainGoal: clean(await read("mainGoal"), 4000),
      marginsAndPromos: clean(await read("marginsAndPromos"), 4000),
      conversionTracking: clean(await read("conversionTracking"), 4000),
      whatsBroken: clean(await read("whatsBroken"), 4000),
      attendees: clean(await read("attendees"), 2000),
      anythingElse: clean(await read("anythingElse"), 4000),
    };
  } catch {
    return null;
  }
}

export async function POST(req: Request) {
  const isJson =
    (req.headers.get("content-type") || "").includes("application/json") ||
    (req.headers.get("accept") || "").includes("application/json");

  if (isRateLimited(req)) {
    return isJson
      ? NextResponse.json({ error: "Too many submissions. Try again in a few minutes." }, { status: 429 })
      : NextResponse.redirect(new URL("/work/intake?intake=rate-limited#form", req.url), 303);
  }

  const data = await parseSubmission(req, isJson);
  if (
    !data ||
    !data.name ||
    !EMAIL.test(data.email) ||
    !data.siteUrl ||
    !data.monthlySpend ||
    !data.mainGoal
  ) {
    return isJson
      ? NextResponse.json(
          { error: "Please fill in your name, a valid email address, site URL, monthly spend, and main goal." },
          { status: 400 },
        )
      : NextResponse.redirect(new URL("/work/intake?intake=invalid#form", req.url), 303);
  }

  const config = getAuditConfig();
  const email = buildIntakeEmail(data);
  const result = await sendEmail({
    to: config.notifyEmail,
    subject: email.subject,
    text: email.text,
    replyTo: data.email,
  });

  if (!result.ok) {
    if (result.reason === "unconfigured") {
      console.warn("[/api/intake] RESEND_API_KEY is unset; intake not sent.");
      return isJson
        ? NextResponse.json(
            { error: "The intake form isn’t live yet. Email your answers to jackson@ctrlswing.com instead." },
            { status: 503 },
          )
        : NextResponse.redirect(new URL("/work/intake?intake=unavailable#form", req.url), 303);
    }
    return isJson
      ? NextResponse.json(
          { error: "Couldn’t send your intake form right now. Try again, or email jackson@ctrlswing.com." },
          { status: 502 },
        )
      : NextResponse.redirect(new URL("/work/intake?intake=error#form", req.url), 303);
  }

  return isJson
    ? NextResponse.json({ ok: true })
    : NextResponse.redirect(new URL("/work/intake?intake=sent#form", req.url), 303);
}

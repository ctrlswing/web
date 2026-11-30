import { NextResponse } from "next/server";

// Self-hosted signup endpoint backed by Kit (ConvertKit) V4.
// Accepts JSON ({ email }) from SubscribeForm, or a plain form POST when
// JavaScript is off (redirecting back home). Never fakes success when unconfigured.

const KIT_BASE = "https://api.kit.com/v4";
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

export async function POST(req: Request) {
  const isJson =
    (req.headers.get("content-type") || "").includes("application/json") ||
    (req.headers.get("accept") || "").includes("application/json");

  if (isRateLimited(req)) {
    return isJson
      ? NextResponse.json({ error: "Too many attempts. Try again in a few minutes." }, { status: 429 })
      : NextResponse.redirect(new URL("/?subscribe=rate-limited#newsletter", req.url), 303);
  }

  let email = "";
  try {
    email = isJson
      ? String((await req.json()).email ?? "")
      : String((await req.formData()).get("email") ?? "");
  } catch {
    // Fall through to validation error.
  }
  email = email.trim().toLowerCase();

  if (!EMAIL.test(email) || email.length > 254) {
    return isJson
      ? NextResponse.json({ error: "That email address doesn't look right." }, { status: 400 })
      : NextResponse.redirect(new URL("/?subscribe=invalid#newsletter", req.url), 303);
  }

  const apiKey = process.env.KIT_API_KEY;
  if (!apiKey) {
    console.warn("[/api/subscribe] KIT_API_KEY is unset; signup not stored.");
    return isJson
      ? NextResponse.json(
          { error: "Newsletter signup is not active yet. Email jackson@ctrlswing.com instead." },
          { status: 503 },
        )
      : NextResponse.redirect(new URL("/?subscribe=unavailable#newsletter", req.url), 303);
  }

  const headers = {
    "content-type": "application/json",
    "x-kit-api-key": apiKey,
  };

  try {
    const upsert = await fetch(`${KIT_BASE}/subscribers`, {
      method: "POST",
      headers,
      body: JSON.stringify({ email_address: email }),
    });

    if (!upsert.ok) {
      console.error("[/api/subscribe] Kit subscriber upsert failed:", upsert.status);
      return isJson
        ? NextResponse.json({ error: "Could not save your email right now. Try again shortly." }, { status: 502 })
        : NextResponse.redirect(new URL("/?subscribe=error#newsletter", req.url), 303);
    }

    const formId = process.env.KIT_FORM_ID;
    const tagId = process.env.KIT_TAG_ID;

    await Promise.all([
      formId
        ? fetch(`${KIT_BASE}/forms/${formId}/subscribers`, {
            method: "POST",
            headers,
            body: JSON.stringify({ email_address: email }),
          }).catch((err) => console.error("[/api/subscribe] Kit form add failed:", err))
        : null,
      tagId
        ? fetch(`${KIT_BASE}/tags/${tagId}/subscribers`, {
            method: "POST",
            headers,
            body: JSON.stringify({ email_address: email }),
          }).catch((err) => console.error("[/api/subscribe] Kit tag add failed:", err))
        : null,
    ]);

    return isJson
      ? NextResponse.json({ ok: true })
      : NextResponse.redirect(new URL("/?subscribed=1#newsletter", req.url), 303);
  } catch (err) {
    console.error("[/api/subscribe] Unexpected error:", err);
    return isJson
      ? NextResponse.json({ error: "Something went wrong. Try again shortly." }, { status: 502 })
      : NextResponse.redirect(new URL("/?subscribe=error#newsletter", req.url), 303);
  }
}

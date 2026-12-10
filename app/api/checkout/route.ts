import { NextResponse } from "next/server";
import Stripe from "stripe";
import { AUDIT_AMOUNT_CENTS, AUDIT_OFFER_ID } from "@/lib/audit";
import { site } from "@/lib/site";

// Creates a Stripe Checkout Session for a $350 Search ads audit.
// Works both as a plain HTML form POST (303 redirect to Stripe Checkout) and
// via JSON fetch ({ url }).

const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_REQUESTS = 10;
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
  return false;
}

function getBaseUrl(req: Request): string {
  const envUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (envUrl) return envUrl.replace(/\/+$/, "");
  try {
    return new URL(req.url).origin;
  } catch {
    return site.url;
  }
}

export async function POST(req: Request) {
  const wantsJson =
    (req.headers.get("accept") || "").includes("application/json") ||
    (req.headers.get("content-type") || "").includes("application/json");

  if (isRateLimited(req)) {
    return wantsJson
      ? NextResponse.json({ error: "Too many checkout requests. Try again shortly." }, { status: 429 })
      : NextResponse.redirect(new URL("/work?checkout=rate-limited#book", req.url), 303);
  }

  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) {
    console.warn("[/api/checkout] STRIPE_SECRET_KEY is unset.");
    return wantsJson
      ? NextResponse.json(
          { error: "Online checkout is not active yet. Email jackson@ctrlswing.com to book." },
          { status: 503 },
        )
      : NextResponse.redirect(new URL("/work?checkout=unavailable#book", req.url), 303);
  }

  const baseUrl = getBaseUrl(req);
  const successUrl =
    process.env.STRIPE_SUCCESS_URL?.trim() || `${baseUrl}/work/thanks?session_id={CHECKOUT_SESSION_ID}`;
  const cancelUrl = `${baseUrl}/work?canceled=1#book`;

  const priceId = process.env.STRIPE_AUDIT_PRICE_ID?.trim() || process.env.STRIPE_WORKING_SESSION_PRICE_ID?.trim();
  const lineItem: Stripe.Checkout.SessionCreateParams.LineItem = priceId
    ? { price: priceId, quantity: 1 }
    : {
        price_data: {
          currency: "usd",
          unit_amount: AUDIT_AMOUNT_CENTS,
          product_data: {
            name: "Search ads audit",
            description:
              "Read-only Google and Microsoft Ads audit with a prioritized written plan, 60 to 90 minute walkthrough and Q&A, and call recording.",
          },
        },
        quantity: 1,
      };

  try {
    const stripe = new Stripe(secretKey);
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: [lineItem],
      success_url: successUrl,
      cancel_url: cancelUrl,
      allow_promotion_codes: true,
      customer_creation: "always",
      custom_fields: [
        {
          key: "store_url",
          label: { type: "custom", custom: "Your site or store URL" },
          type: "text",
        },
        {
          key: "monthly_spend",
          label: { type: "custom", custom: "Rough monthly Google and Microsoft ad spend" },
          type: "text",
        },
      ],
      custom_text: {
        submit: {
          message:
            "Full refund before read-only access is granted and at least 3 business days before your call. Non-refundable once audit work starts.",
        },
      },
      metadata: {
        offer: AUDIT_OFFER_ID,
        source: "ctrlswing.com",
      },
    });

    if (!session.url) {
      throw new Error("Stripe did not return a checkout URL.");
    }

    return wantsJson
      ? NextResponse.json({ url: session.url })
      : NextResponse.redirect(session.url, 303);
  } catch (err) {
    console.error("[/api/checkout] Stripe checkout creation failed:", err);
    return wantsJson
      ? NextResponse.json({ error: "Could not start checkout right now. Email jackson@ctrlswing.com." }, { status: 502 })
      : NextResponse.redirect(new URL("/work?checkout=error#book", req.url), 303);
  }
}

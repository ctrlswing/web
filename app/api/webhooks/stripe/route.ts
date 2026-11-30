import { NextResponse } from "next/server";
import Stripe from "stripe";

// Verifies Stripe webhook signatures and handles completed Working Session checkouts.
// Point your Stripe webhook endpoint at https://ctrlswing.com/api/webhooks/stripe
// subscribed to `checkout.session.completed`.

export async function POST(req: Request) {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!secretKey || !webhookSecret) {
    console.warn("[/api/webhooks/stripe] Missing STRIPE_SECRET_KEY or STRIPE_WEBHOOK_SECRET.");
    return NextResponse.json({ error: "Webhook not configured." }, { status: 503 });
  }

  const signature = req.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing stripe-signature header." }, { status: 400 });
  }

  const rawBody = await req.text();
  const stripe = new Stripe(secretKey);

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch (err) {
    console.error("[/api/webhooks/stripe] Signature verification failed:", err);
    return NextResponse.json({ error: "Invalid signature." }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const customFields = Object.fromEntries(
      (session.custom_fields ?? []).map((f) => [f.key, f.text?.value ?? ""]),
    );
    console.info("[/api/webhooks/stripe] Working session paid:", {
      sessionId: session.id,
      paymentStatus: session.payment_status,
      amountTotal: session.amount_total,
      offer: session.metadata?.offer ?? "unknown",
      storeUrl: customFields.store_url ?? "",
    });
  }

  return NextResponse.json({ received: true });
}

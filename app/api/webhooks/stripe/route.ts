import { NextResponse } from "next/server";
import Stripe from "stripe";
import { buildAccessInstructionsEmail, getAuditConfig } from "@/lib/audit";
import { sendEmail } from "@/lib/resend";

// Verifies Stripe webhook signatures, logs completed Search ads audit checkouts,
// and emails read-only access + intake instructions via Resend.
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
      (session.custom_fields ?? []).map((f) => [f.key, f.text?.value?.trim() ?? ""]),
    );
    const buyerEmail = session.customer_details?.email?.trim() || session.customer_email?.trim() || "";
    const buyerName = session.customer_details?.name?.trim() || "";
    const firstName = buyerName ? buyerName.split(/\s+/)[0] : undefined;
    const storeUrl = customFields.store_url ?? "";
    const monthlySpend = customFields.monthly_spend ?? "";

    console.info("[/api/webhooks/stripe] Search ads audit paid:", {
      sessionId: session.id,
      paymentStatus: session.payment_status,
      amountTotal: session.amount_total,
      offer: session.metadata?.offer ?? "unknown",
      storeUrl,
      monthlySpend,
    });

    const isPaid = session.payment_status === "paid" || session.payment_status === "no_payment_required";
    if (isPaid) {
      const config = getAuditConfig();
      let buyerEmailStatus = "skipped (no buyer email)";

      if (buyerEmail) {
        const email = buildAccessInstructionsEmail({ firstName, storeUrl, config });
        const result = await sendEmail({
          to: buyerEmail,
          subject: email.subject,
          text: email.text,
          replyTo: config.notifyEmail,
        });
        if (result.ok) {
          buyerEmailStatus = `sent (${result.id})`;
        } else if (result.reason === "unconfigured") {
          console.warn("[/api/webhooks/stripe] RESEND_API_KEY is unset; access instructions email not sent.");
          buyerEmailStatus = "not sent (RESEND_API_KEY unset)";
        } else {
          buyerEmailStatus = `failed (HTTP ${result.status ?? "unknown"})`;
        }
      }

      const amountDollars =
        typeof session.amount_total === "number" ? `$${(session.amount_total / 100).toFixed(2)}` : "unknown";
      const notifyText = [
        "New Search ads audit payment received.",
        "",
        `Buyer: ${buyerName || "(not provided)"} <${buyerEmail || "no email"}>`,
        `Site URL: ${storeUrl || "(not provided)"}`,
        `Monthly spend: ${monthlySpend || "(not provided)"}`,
        `Amount paid: ${amountDollars}`,
        `Session ID: ${session.id}`,
        `Access instructions email: ${buyerEmailStatus}`,
      ].join("\n");

      const notifyResult = await sendEmail({
        to: config.notifyEmail,
        subject: `Paid search ads audit: ${storeUrl || buyerName || buyerEmail || session.id}`,
        text: notifyText,
        ...(buyerEmail ? { replyTo: buyerEmail } : {}),
      });
      if (!notifyResult.ok && notifyResult.reason === "error") {
        console.error("[/api/webhooks/stripe] Owner notification email failed:", notifyResult.status);
      }
    }
  }

  return NextResponse.json({ received: true });
}

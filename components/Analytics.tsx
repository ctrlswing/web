"use client";

import { Analytics as VercelAnalytics, type BeforeSendEvent } from "@vercel/analytics/next";

// Strip Stripe Checkout session IDs from /work/thanks URLs before sending page views.
function redactEvent(event: BeforeSendEvent): BeforeSendEvent {
  try {
    const url = new URL(event.url);
    if (url.searchParams.has("session_id")) {
      url.searchParams.delete("session_id");
      return { ...event, url: url.toString() };
    }
  } catch {
    // Keep event unchanged if URL parsing fails.
  }
  return event;
}

export function Analytics() {
  return <VercelAnalytics beforeSend={redactEvent} />;
}

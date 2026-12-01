import type { Metadata } from "next";
import { pageMetadata } from "@/lib/meta";
import { Page } from "@/components/Page";
import { site } from "@/lib/site";

// Where Stripe sends people after paying (unless STRIPE_SUCCESS_URL points straight at Cal.com).
export const metadata: Metadata = pageMetadata({ title: "You are booked", share: "work", robots: { index: false, follow: false } });

export default function Thanks() {
  const email = <a href={`mailto:${site.email}`}>{site.email}</a>;
  return (
    <Page nav="work">
      <article className="qp-prose">
        <h1>You are booked.</h1>
        <p>Thanks for paying for a Working Session. Check your email for your Stripe receipt.</p>
        {site.bookingUrl ? (
          <p>
            Next step: <a href={site.bookingUrl}>pick a time on my calendar</a>, or reply to {email} with two times that work
            for you this week.
          </p>
        ) : (
          <p>Next step: reply to {email} with two times that work for you this week.</p>
        )}
        <p>
          If you need to reschedule or cancel for a full refund, email {email} at least 24 hours before our scheduled time.
        </p>
      </article>
    </Page>
  );
}

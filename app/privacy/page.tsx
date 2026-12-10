import type { Metadata } from "next";
import { pageMetadata } from "@/lib/meta";
import { DocHeader } from "@/components/DocHeader";
import { Page } from "@/components/Page";
import { site } from "@/lib/site";

export const metadata: Metadata = pageMetadata({ title: "Privacy", share: "home" });

export default function Privacy() {
  const email = <a href={`mailto:${site.email}`}>{site.email}</a>;
  return (
    <Page nav={null}>
      <article className="qp-prose">
        <DocHeader title="Privacy" updated="2026-12-10" />
        <p>This site is operated by Jackson (@ctrlswing) at ctrlswing.com.</p>

        <h2>What is collected</h2>
        <ul>
          <li>
            <strong>Newsletter signup:</strong> If you subscribe, your email address is sent through <code>/api/subscribe</code> and
            stored with Kit (ConvertKit) so I can send short notes and manage unsubscribes.
          </li>
          <li>
            <strong>Search ads audit checkout:</strong> Payments are processed by Stripe. Stripe collects your billing details,
            email address, site URL, and rough monthly spend submitted at checkout. Card numbers never touch ctrlswing.com
            servers. After payment, your email address is used through Resend to send read-only access and onboarding
            instructions.
          </li>
          <li>
            <strong>Audit intake, read-only access, and recordings:</strong> Answers submitted through <code>/work/intake</code>{" "}
            are emailed to me via Resend so I can prepare your audit. Read-only access to Google Ads, Microsoft Ads, and
            Merchant Center is used solely to review your accounts for the audit and may be revoked at any time after our
            call. Call recordings are shared only with you and your team.
          </li>
          <li>
            <strong>Hosting:</strong> The site runs on Vercel, which keeps request logs, including IP addresses, to run and
            protect the site. When you book a Search ads audit, your site URL and rough monthly spend are also written to
            those logs.
          </li>
          <li>
            <strong>Analytics:</strong> The site uses Vercel Web Analytics to count page views and referrers. It does not use
            cookies or track you across sites.
          </li>
          <li>
            <strong>Direct email:</strong> If you email {email}, I keep the message so I can reply and work with you.
          </li>
        </ul>

        <h2>What is not collected</h2>
        <p>No third-party ad tracking pixels. No selling, renting, or sharing your email address with data brokers.</p>

        <h2>Your choices</h2>
        <p>
          Every newsletter email includes a one-click unsubscribe link. To export or delete any information you have shared,
          email {email}.
        </p>
      </article>
    </Page>
  );
}

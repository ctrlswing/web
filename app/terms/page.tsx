import type { Metadata } from "next";
import { pageMetadata } from "@/lib/meta";
import { DocHeader } from "@/components/DocHeader";
import { Page } from "@/components/Page";
import { site } from "@/lib/site";

export const metadata: Metadata = pageMetadata({ title: "Terms", share: "home" });

export default function Terms() {
  return (
    <Page nav={null}>
      <article className="qp-prose">
        <DocHeader title="Terms" updated="2026-12-10" />
        <p>By using ctrlswing.com or purchasing a Search ads audit, you agree to these terms.</p>

        <h2>Site content and open-source software</h2>
        <p>
          Posts and notes on ctrlswing.com are for informational purposes. Open-source software published under{" "}
          <code>@ctrlswing/*</code> (including <code>@ctrlswing/google-ads-mcp</code> and <code>@ctrlswing/bing-ads-mcp</code>)
          is licensed under the MIT License and provided as is. You are responsible for reviewing dry-run previews and
          approving any live changes made to your advertising accounts.
        </p>

        <h2>Search ads audits</h2>
        <p>
          A Search ads audit ($350 flat fee) includes a read-only review of your Google and Microsoft Ads accounts, a
          prioritized written plan delivered 24 hours before our call, a 60 to 90 minute live video walkthrough and Q&amp;A,
          and a call recording. Audits are advisory and do not guarantee specific ad spend, ROAS, or revenue outcomes.
          Read-only access must be granted at least 3 business days before the scheduled call; if access arrives later, we
          will reschedule so the audit is not rushed. Any follow-on execution or custom workflow build is scoped and
          agreed separately in writing before work starts.
        </p>

        <h2>Refunds and rescheduling</h2>
        <p>
          Search ads audits are eligible for a full refund before read-only account access is granted and at least 3
          business days before the scheduled call. Once audit work starts or within 3 business days of the scheduled call,
          fees are non-refundable. You may reschedule once with at least 24 hours notice. If a follow-on build is agreed
          separately, it is refundable before kickoff and non-refundable once build work is underway.
        </p>

        <h2>Contact</h2>
        <p>
          Questions about these terms: <a href={`mailto:${site.email}`}>{site.email}</a>.
        </p>
      </article>
    </Page>
  );
}

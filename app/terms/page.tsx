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
        <DocHeader title="Terms" updated="2026-11-30" />
        <p>By using ctrlswing.com or purchasing a Working Session, you agree to these terms.</p>

        <h2>Site content and open-source software</h2>
        <p>
          Posts and notes on ctrlswing.com are for informational purposes. Open-source software published under{" "}
          <code>@ctrlswing/*</code> (including <code>@ctrlswing/google-ads-mcp</code> and <code>@ctrlswing/bing-ads-mcp</code>)
          is licensed under the MIT License and provided as is. You are responsible for reviewing dry-run previews and
          approving any live changes made to your advertising accounts.
        </p>

        <h2>Working Sessions</h2>
        <p>
          A Working Session ($350 flat fee) is a 60 to 90 minute advisory and architecture call. Sessions are advisory and do
          not guarantee specific ad spend, ROAS, or revenue outcomes. Any follow-on custom workflow build is scoped and agreed
          separately in writing before work starts.
        </p>

        <h2>Refunds and rescheduling</h2>
        <p>
          Working Sessions are eligible for a full refund anytime up to 24 hours before the scheduled call time, and may be
          rescheduled once with at least 24 hours notice. Sessions are non-refundable within 24 hours of the scheduled call or
          after the session has taken place. If a follow-on custom build is agreed separately, it is refundable before kickoff
          and non-refundable once build work is underway.
        </p>

        <h2>Contact</h2>
        <p>
          Questions about these terms: <a href={`mailto:${site.email}`}>{site.email}</a>.
        </p>
      </article>
    </Page>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { Page } from "@/components/Page";
import { getAuditConfig } from "@/lib/audit";
import { pageMetadata } from "@/lib/meta";
import { site } from "@/lib/site";

export const dynamic = "force-dynamic";

// Where Stripe sends people after paying for a Search ads audit.
export const metadata: Metadata = pageMetadata({
  title: "You’re booked",
  share: "work",
  robots: { index: false, follow: false },
});

export default function Thanks() {
  const { googleEmail, microsoftEmail, calendarUrl } = getAuditConfig();
  const email = <a href={`mailto:${site.email}`}>{site.email}</a>;

  return (
    <Page nav="work">
      <article className="qp-prose">
        <h1>You’re booked.</h1>
        <p>
          Payment went through. Here is what to do next so I can get into your accounts and put the audit together before
          we meet:
        </p>

        <ol>
          <li>
            {calendarUrl ? (
              <>
                <a href={calendarUrl} target="_blank" rel="noopener noreferrer">
                  Pick a call time on my calendar
                </a>
                .
              </>
            ) : (
              <>Reply to {email} with two call times that work for you.</>
            )}{" "}
            Book a slot at least 5 business days out so I have room to do the teardown properly. Feel free to add whoever
            actually runs the accounts to the calendar invite.
          </li>
          <li>
            <Link href="/work/intake">Fill out the short intake form</Link>. It takes about 5 minutes and gives me the
            business context that doesn’t show up in ad data.
          </li>
          <li>
            Grant read-only access using the steps below (I also email these right after payment). Please send access at
            least 3 business days before our call. If it comes in late, we’ll push the call back so the work doesn’t get
            rushed.
          </li>
        </ol>

        <p>
          Once I have access and your intake notes, I’ll handle the digging and send your prioritized written plan 24
          hours before we meet.
        </p>

        <h2>How to grant read-only access</h2>
        <p>Follow the steps for each platform you run.</p>

        <h3>Google Ads (via MCC link)</h3>
        <ol>
          <li>
            Drop your 10-digit Google Ads Customer ID in the <Link href="/work/intake">intake form</Link> (or email it to{" "}
            {email}).
          </li>
          <li>I’ll send a manager link request from my MCC.</li>
          <li>
            Approve the request under Admin, then Access and security, then Managers. I only pull read-only data and never
            touch live spend.
          </li>
        </ol>

        <h3>Google Merchant Center (if you run Shopping)</h3>
        <ol>
          <li>Click the Settings gear icon, then Access and services, then People and access.</li>
          <li>
            Click Add person and enter <code>{googleEmail}</code>.
          </li>
          <li>
            Select Standard access and save. Merchant Center doesn’t have a read-only role, so Standard is the lowest
            level. I won’t touch or edit anything in there.
          </li>
        </ol>

        <h3>Microsoft Ads (if applicable)</h3>
        <ol>
          <li>Go to Settings (or Tools), then Account access (or User management).</li>
          <li>Click Invite user.</li>
          <li>
            Enter <code>{microsoftEmail}</code>, choose the Viewer role, and send.
          </li>
        </ol>

        <p>
          Hit any snags with scheduling or access? Email me directly at {email}.
        </p>
      </article>
    </Page>
  );
}

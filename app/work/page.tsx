import type { Metadata } from "next";
import { Notice } from "@/components/Notice";
import { Page } from "@/components/Page";
import { pageMetadata } from "@/lib/meta";
import { site } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Search ads audit",
  description: "How I’d fix and grow your Google and Microsoft Ads.",
});

type Props = { searchParams: Promise<{ canceled?: string; checkout?: string }> };

const Email = () => <a href={`mailto:${site.email}`}>{site.email}</a>;

// What /api/checkout and Stripe send people back to /work#book with.
function checkoutNotice(q: { canceled?: string; checkout?: string }) {
  if (q.canceled) return <>Checkout canceled. Nothing was charged.</>;
  switch (q.checkout) {
    case "unavailable":
      return <>Online checkout isn’t live yet. Email <Email /> to book.</>;
    case "error":
      return <>Checkout couldn’t start. Try again, or email <Email />.</>;
    case "rate-limited":
      return <>Too many checkout attempts. Try again in a few minutes.</>;
    default:
      return null;
  }
}

export default async function Work({ searchParams }: Props) {
  const notice = checkoutNotice(await searchParams);
  return (
    <Page nav="work">
      <article className="qp-prose">
        <h1>Search ads audit</h1>
        <p>How I’d fix and grow your Google and Microsoft Ads.</p>
        <p>
          I connect to your accounts with read-only access, dig through the raw data, and walk you through a prioritized
          plan for what to cut, what to fix, and where to grow.
        </p>
        <p>
          I’ve managed ad accounts for 7 years and build custom read-only AI tools around the craft. Those tools handle
          the mechanical digging across search terms, campaigns, and Shopping feeds before we ever get on a call. Nothing
          touches your live spend, and we don’t spend our time together clicking through basic UI tabs.
        </p>

        <h2>What you get</h2>
        <ul>
          <li>
            <strong>Full account teardown:</strong> A read-only review of campaign structure, bidding, search terms,
            wasted spend, and Shopping feed health.
          </li>
          <li>
            <strong>Prioritized written plan:</strong> Concrete fixes and growth opportunities, ranked by impact in plain
            English. I send this 24 hours before our call so you can skim it first.
          </li>
          <li>
            <strong>Live walkthrough and Q&amp;A:</strong> A 60-minute video walkthrough inside your actual account, plus
            up to 30 minutes of live Q&amp;A (up to 90 minutes total). We’ll factor in the business context that doesn’t
            show up in ad data, like margins, inventory, and promos, and agree on what to tackle first. Feel free to
            bring whoever actually runs the accounts.
          </li>
          <li>
            <strong>Call recording:</strong> Sent over afterward so your team can reference it anytime.
          </li>
        </ul>

        <h2>How it works</h2>
        <ol>
          <li>Complete checkout below.</li>
          <li>
            Right after payment, you’ll book a call slot on my calendar at least 5 business days out so I have room to do
            the work properly. You’ll also get a short intake form and instructions to grant read-only access to Google
            Ads, Microsoft Ads, and Merchant Center (if applicable).
          </li>
          <li>
            Grant read-only access at least 3 business days before your call. If access comes in late, we’ll push the
            call back so the audit doesn’t get rushed.
          </li>
          <li>
            I’ll send your written plan 24 hours before we meet. Then we get on the call, walk through the account
            together, and answer your team’s questions.
          </li>
        </ol>

        <h2>What happens after</h2>
        <p>
          The plan and recording are yours. Hand them to your team, run the changes yourself, or we can talk about next
          steps if you want help executing it or setting up read-only AI workflows for your accounts. No retainer
          required.
        </p>
        <p>Best for brands and teams spending at least $5k/month on Google or Microsoft Ads.</p>

        <div className="qp-action" id="book">
          {notice && <Notice>{notice}</Notice>}
          <form className="qp-action" action="/api/checkout" method="post">
            <button className="qp-button" type="submit">Book and pay $350</button>
          </form>
        </div>

        <p>
          Not sure if your account is a fit? Email <Email /> with your site and rough monthly spend.
        </p>
      </article>
    </Page>
  );
}

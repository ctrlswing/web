import type { Metadata } from "next";
import { Notice } from "@/components/Notice";
import { Page } from "@/components/Page";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Work with me",
  description: "I help small ecommerce teams automate their recurring Google and Bing Search and Shopping busywork with AI agents.",
};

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

const examples = [
  "Weekly Google and Bing search-term waste audits and negative keyword lists",
  "Google-to-Bing campaign and Shopping parity checks to catch silent import bugs",
  "Merchant Center disapproval and Shopping bleeder triage across Google and Microsoft feeds",
  "Plain-English Monday morning account summaries pulled straight from live data",
];

const questions: { q: string; a: string }[] = [
  {
    q: "What happens right after I pay?",
    a: "You will be redirected to pick a time on my calendar. We jump straight into your live accounts on the call.",
  },
  {
    q: "Do I need to give you admin access to my ad accounts?",
    a: "No. Screen-sharing works fine for the working session. You keep full control of your accounts and credentials.",
  },
  {
    q: "What tools do we need?",
    a: "Your existing Google Ads or Microsoft Advertising accounts and an AI client like Claude, Codex, or Cursor. No extra paid software subscriptions required.",
  },
  {
    q: "What is your refund policy?",
    a: "Full refund anytime up to 24 hours before our scheduled call, or reschedule once at no charge. Non-refundable within 24 hours of the call or after the session takes place.",
  },
];

export default async function Work({ searchParams }: Props) {
  const notice = checkoutNotice(await searchParams);
  return (
    <Page nav="work">
      <article className="qp-prose">
        <h1>Give me a job you do every Monday.</h1>
        <p>
          I help small ecommerce teams ($1M to $15M/yr) automate their recurring Google and Bing Search and Shopping busywork
          with AI agents.
        </p>

        <h2>Working Session ($350, flat fee)</h2>
        <p>
          A 60 to 90 minute working call on your live Google and Bing accounts. We pick the highest-leverage recurring task
          worth automating, look at your actual data and setup, and map out the exact workflow using open-source tools and
          dry-run guardrails.
        </p>
        <p>
          You leave with a written plan your team can run right away. If it makes sense for me to build it for you afterward,
          we can scope that on the call.
        </p>
        <div className="qp-action" id="book">
          {notice && <Notice>{notice}</Notice>}
          <form className="qp-action" action="/api/checkout" method="post">
            <button className="qp-button" type="submit">Book and pay $350</button>
            <p className="qp-action-note">
              Full refund anytime up to 24 hours before our scheduled call. Non-refundable within 24 hours of the call or once
              completed.
            </p>
          </form>
        </div>

        <h2>Examples of what we tackle</h2>
        <ul>
          {examples.map((e) => (
            <li key={e}>{e}</li>
          ))}
        </ul>

        <h2>Questions</h2>
        <div className="qp-disclosures">
          {questions.map(({ q, a }) => (
            <details className="qp-disclosure" key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </article>
    </Page>
  );
}

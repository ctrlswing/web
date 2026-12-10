"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Notice } from "./Notice";

type State = "idle" | "sending" | "done" | "error";

const serverMessages: Record<string, string> = {
  invalid: "Please fill in your name, a valid email address, site URL, monthly spend, and main goal.",
  unavailable: "The intake form isn’t live yet. Email your answers to jackson@ctrlswing.com instead.",
  error: "Couldn’t send your intake form right now. Try again, or email jackson@ctrlswing.com.",
  "rate-limited": "Too many submissions. Try again in a few minutes.",
};

export function IntakeForm({ status }: { status?: string }) {
  const initial: State = status === "sent" ? "done" : status && serverMessages[status] ? "error" : "idle";
  const [state, setState] = useState<State>(initial);
  const [message, setMessage] = useState(status ? serverMessages[status] ?? "" : "");
  const [answered, setAnswered] = useState(false);
  const doneRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (answered && state === "done") doneRef.current?.focus({ preventScroll: true });
  }, [answered, state]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const payload = Object.fromEntries(Array.from(form.entries(), ([k, v]) => [k, String(v).trim()]));
    setState("sending");
    setMessage("");
    try {
      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "content-type": "application/json", accept: "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || serverMessages.error);
      setAnswered(true);
      setState("done");
    } catch (err) {
      setState("error");
      setMessage(err instanceof Error ? err.message : serverMessages.error);
    }
  }

  if (state === "done") {
    return (
      <div className="cs-form" id="form" ref={doneRef} tabIndex={-1}>
        <Notice>Intake received. I’ll review your notes and reply once account access is connected.</Notice>
        <p>
          Need the calendar link or read-only access steps again? Go back to{" "}
          <Link href="/work/thanks">your booking confirmation</Link>.
        </p>
      </div>
    );
  }

  const disabled = state === "sending";

  return (
    <form className="cs-form" id="form" action="/api/intake" method="post" onSubmit={onSubmit}>
      {state === "error" && message && <Notice>{message}</Notice>}

      <div className="cs-field">
        <label htmlFor="intake-name">Your name</label>
        <input id="intake-name" className="qp-input" type="text" name="name" required autoComplete="name" disabled={disabled} />
      </div>

      <div className="cs-field">
        <label htmlFor="intake-email">Email</label>
        <input id="intake-email" className="qp-input" type="email" name="email" required autoComplete="email" disabled={disabled} />
      </div>

      <div className="cs-field">
        <label htmlFor="intake-site">Site URL</label>
        <input
          id="intake-site"
          className="qp-input"
          type="text"
          name="siteUrl"
          required
          autoComplete="url"
          placeholder="https://example.com"
          disabled={disabled}
        />
      </div>

      <div className="cs-field">
        <label htmlFor="intake-cid">Google Ads 10-digit Customer ID</label>
        <p className="qp-small qp-dim cs-field-hint">
          Optional. Drop it here so I can send a read-only manager link request from my MCC. Skip if you only run Microsoft Ads.
        </p>
        <input
          id="intake-cid"
          className="qp-input"
          type="text"
          name="googleAdsCid"
          placeholder="123-456-7890"
          disabled={disabled}
        />
      </div>

      <div className="cs-field">
        <label htmlFor="intake-spend">Rough monthly ad spend</label>
        <p className="qp-small qp-dim cs-field-hint">Split between Google Ads and Microsoft Ads, if you run both.</p>
        <input id="intake-spend" className="qp-input" type="text" name="monthlySpend" required disabled={disabled} />
      </div>

      <div className="cs-field">
        <label htmlFor="intake-goal">What is the main goal right now, and what number matters most?</label>
        <p className="qp-small qp-dim cs-field-hint">
          Target ROAS, target CPA, MER, scaling spend without tanking margin, cleaning up wasted spend, etc.
        </p>
        <textarea id="intake-goal" className="qp-input" name="mainGoal" rows={3} required disabled={disabled} />
      </div>

      <div className="cs-field">
        <label htmlFor="intake-margins">What should I know about your margins, products, or promos?</label>
        <p className="qp-small qp-dim cs-field-hint">
          Rough gross margin, high-priority vs. low-margin SKUs, frequent stockouts, seasonal swings, or big sales coming up.
        </p>
        <textarea id="intake-margins" className="qp-input" name="marginsAndPromos" rows={3} disabled={disabled} />
      </div>

      <div className="cs-field">
        <label htmlFor="intake-tracking">Is there anything weird about your conversion tracking?</label>
        <p className="qp-small qp-dim cs-field-hint">
          Shopify vs. GA4 gaps, server-side tracking, offline conversions, recent site rebuilds, or anything you already know
          you don’t trust.
        </p>
        <textarea id="intake-tracking" className="qp-input" name="conversionTracking" rows={3} disabled={disabled} />
      </div>

      <div className="cs-field">
        <label htmlFor="intake-broken">What feels broken, stagnant, or confusing right now?</label>
        <p className="qp-small qp-dim cs-field-hint">
          Specific campaigns, Shopping feeds, past agency changes, or questions you want answered on the call.
        </p>
        <textarea id="intake-broken" className="qp-input" name="whatsBroken" rows={3} disabled={disabled} />
      </div>

      <div className="cs-field">
        <label htmlFor="intake-attendees">Who else is joining the call?</label>
        <p className="qp-small qp-dim cs-field-hint">
          Optional. Drop their names, roles, and emails if you want me to add them to the invite.
        </p>
        <textarea id="intake-attendees" className="qp-input" name="attendees" rows={2} disabled={disabled} />
      </div>

      <div className="cs-field">
        <label htmlFor="intake-other">Anything else I should know before I look under the hood?</label>
        <p className="qp-small qp-dim cs-field-hint">Optional.</p>
        <textarea id="intake-other" className="qp-input" name="anythingElse" rows={2} disabled={disabled} />
      </div>

      <div className="qp-action">
        <button className="qp-button" type="submit" disabled={disabled}>
          {disabled ? "Sending" : "Send intake"}
        </button>
      </div>
    </form>
  );
}

"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Notice } from "./Notice";

type State = "idle" | "sending" | "done" | "error";

// Messages for the no-JavaScript path: /api/subscribe redirects back with ?subscribe=…
const serverMessages: Record<string, string> = {
  invalid: "That email address doesn’t look right.",
  unavailable: "Newsletter signup isn’t live yet. Email jackson@ctrlswing.com instead.",
  error: "Couldn’t save your email right now. Try again shortly.",
  "rate-limited": "Too many attempts. Try again in a few minutes.",
};

// Posts to the self-hosted /api/subscribe endpoint (Kit). Works without JavaScript too:
// the plain form POST redirects back to /#newsletter with ?subscribed=1 or ?subscribe=<error>.
// On success the row gives way, in place, to "You’re in." stamped in (Quiet Page Signup).
export function SubscribeForm({ line, status }: { line: string; status?: string }) {
  const initial: State = status === "subscribed" ? "done" : status && serverMessages[status] ? "error" : "idle";
  const [state, setState] = useState<State>(initial);
  const [message, setMessage] = useState(status ? serverMessages[status] ?? "" : "");
  const [answered, setAnswered] = useState(false);
  const doneRef = useRef<HTMLParagraphElement>(null);

  // Put focus on the answer, without scrolling: it appears right where they were, and the
  // stamp starts oversized, which would otherwise make the browser scroll to "reveal" it.
  useEffect(() => {
    if (answered && state === "done") doneRef.current?.focus({ preventScroll: true });
  }, [answered, state]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get("email") || "").trim();
    setState("sending");
    setMessage("");
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "content-type": "application/json", accept: "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Something went wrong. Try again shortly.");
      setAnswered(true);
      setState("done");
    } catch (err) {
      setState("error");
      setMessage(err instanceof Error ? err.message : "Something went wrong. Try again shortly.");
    }
  }

  return (
    <form className="qp-signup" action="/api/subscribe" method="post" onSubmit={onSubmit}>
      <label htmlFor="cs-email">{line}</label>
      {state === "done" ? (
        <p ref={doneRef} className="qp-signup-done" role="status" tabIndex={-1}>
          You’re in.
        </p>
      ) : (
        <>
          <div className="qp-signup-row">
            <input
              id="cs-email"
              className="qp-input"
              type="email"
              name="email"
              required
              autoComplete="email"
              placeholder="you@example.com"
              disabled={state === "sending"}
            />
            <button className="qp-button" type="submit" disabled={state === "sending"}>
              {state === "sending" ? "Sending" : "Subscribe"}
            </button>
          </div>
          {state === "error" && message && <Notice>{message}</Notice>}
        </>
      )}
    </form>
  );
}

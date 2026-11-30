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

// "jackson.smith+news@…" → "Jackson". Anything that doesn't look like a name → "".
function nameFrom(email: string) {
  const first = (email.split("@")[0] || "").split(/[._+-]/)[0];
  return /^[a-z]{2,20}$/i.test(first) ? first[0].toUpperCase() + first.slice(1).toLowerCase() : "";
}

// The confirmation types itself out once (Quiet Page Signup); whole under reduced motion.
function TypedLine({ text }: { text: string }) {
  const [shown, setShown] = useState(text.length);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setShown(0);
    let i = 0;
    const t = window.setInterval(() => {
      i += 1;
      setShown(i);
      if (i >= text.length) window.clearInterval(t);
    }, 35);
    return () => window.clearInterval(t);
  }, [text]);
  return (
    <>
      <span aria-hidden="true">{text.slice(0, shown)}</span>
      <span className="qp-sr-only">{text}</span>
    </>
  );
}

// Posts to the self-hosted /api/subscribe endpoint (Kit). Works without JavaScript too:
// the plain form POST redirects back to /#newsletter with ?subscribed=1 or ?subscribe=<error>.
export function SubscribeForm({ line, status }: { line: string; status?: string }) {
  const initial: State = status === "subscribed" ? "done" : status && serverMessages[status] ? "error" : "idle";
  const [state, setState] = useState<State>(initial);
  const [message, setMessage] = useState(status ? serverMessages[status] ?? "" : "");
  const [name, setName] = useState("");
  const [typed, setTyped] = useState(false);
  const asideTimer = useRef<number | undefined>(undefined);

  const confirmation = name ? `You’re in, ${name}.` : "You’re in.";

  useEffect(() => {
    if (state !== "done") return;
    // Show the unsubscribe note once the line has finished typing.
    const delay = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : confirmation.length * 35 + 120;
    asideTimer.current = window.setTimeout(() => setTyped(true), delay);
    return () => window.clearTimeout(asideTimer.current);
  }, [state, confirmation]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get("email") || "");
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
      setName(nameFrom(email));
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
        <>
          <p className="qp-signup-done" role="status">
            <TypedLine text={confirmation} />
          </p>
          <p className="qp-signup-aside" style={{ visibility: typed ? "visible" : "hidden" }}>
            Every email has a one-click unsubscribe.
          </p>
        </>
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

"use client";

import { useEffect, useRef, useState, type FormEvent, type MouseEvent } from "react";
import Link from "next/link";
import { Notice } from "./Notice";

type State = "idle" | "sending" | "done" | "error";

// Messages for the no-JavaScript path: /api/subscribe redirects back with ?subscribe=…
const serverMessages: Record<string, string> = {
  invalid: "That email address doesn’t look right.",
  unavailable: "Newsletter signup isn’t live yet. Email jackson@ctrlswing.com instead.",
  error: "Couldn’t save your email right now. Try again shortly.",
  "rate-limited": "Too many attempts. Try again in a few minutes.",
};

type Latest = { title: string; href: string };

// Posts to the self-hosted /api/subscribe endpoint (Kit). Works without JavaScript too:
// the plain form POST redirects back to /#newsletter with ?subscribed=1 or ?subscribe=<error>.
// On success the form gives way to the Quiet Page Signup confirmation: "You’re in." stamped
// in at 32px, the address it went to (with a way to change it), and the newest post.
export function SubscribeForm({ line, status, latest }: { line: string; status?: string; latest?: Latest }) {
  const initial: State = status === "subscribed" ? "done" : status && serverMessages[status] ? "error" : "idle";
  const [state, setState] = useState<State>(initial);
  const [message, setMessage] = useState(status ? serverMessages[status] ?? "" : "");
  const [email, setEmail] = useState("");
  const [moved, setMoved] = useState(false);
  const titleRef = useRef<HTMLParagraphElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const doneAt = useRef(0);

  // After an action, put focus where the answer is: on "You’re in.", or back in the field.
  // preventScroll: the answer appears right where they were, and the stamp starts oversized,
  // which would otherwise make the browser scroll to "reveal" it.
  useEffect(() => {
    if (!moved) return;
    if (state === "done") titleRef.current?.focus({ preventScroll: true });
    if (state === "idle") {
      inputRef.current?.focus({ preventScroll: true });
      inputRef.current?.select();
    }
  }, [state, moved]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const value = String(new FormData(e.currentTarget).get("email") || "").trim();
    setState("sending");
    setMessage("");
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "content-type": "application/json", accept: "application/json" },
        body: JSON.stringify({ email: value }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Something went wrong. Try again shortly.");
      setEmail(value);
      setMoved(true);
      doneAt.current = Date.now();
      setState("done");
    } catch (err) {
      setState("error");
      setMessage(err instanceof Error ? err.message : "Something went wrong. Try again shortly.");
    }
  }

  function changeAddress(e: MouseEvent<HTMLAnchorElement>) {
    e.preventDefault();
    // "Change it" lands right under where Subscribe was: ignore the second click of a double-click.
    if (Date.now() - doneAt.current < 800) return;
    setMoved(true);
    setState("idle");
  }

  if (state === "done") {
    return (
      <div className="qp-signup-done" role="status">
        <p ref={titleRef} className="qp-signup-title" tabIndex={-1}>
          You’re in.
        </p>
        {email ? (
          <p>
            The next note goes to <strong>{email}</strong>.{" "}
            <a href="#newsletter" onClick={changeAddress}>
              Change it
            </a>
          </p>
        ) : (
          <p>The next note lands in your inbox.</p>
        )}
        {latest && (
          <p>
            While you wait, read <Link href={latest.href}>{latest.title}</Link>.
          </p>
        )}
      </div>
    );
  }

  return (
    <form className="qp-signup" action="/api/subscribe" method="post" onSubmit={onSubmit}>
      <label htmlFor="cs-email">{line}</label>
      <div className="qp-signup-row">
        <input
          ref={inputRef}
          id="cs-email"
          className="qp-input"
          type="email"
          name="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
          defaultValue={email}
          disabled={state === "sending"}
        />
        <button className="qp-button" type="submit" disabled={state === "sending"}>
          {state === "sending" ? "Sending" : "Subscribe"}
        </button>
      </div>
      {state === "error" && message && <Notice>{message}</Notice>}
    </form>
  );
}

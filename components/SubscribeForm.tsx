"use client";

import { useState, type FormEvent } from "react";

type State = "idle" | "sending" | "done" | "error";

// Posts to the self-hosted /api/subscribe endpoint. Works without JavaScript too:
// the plain form POST is handled by the route and redirects back with ?subscribed=1.
export function SubscribeForm({ line }: { line: string }) {
  const [state, setState] = useState<State>("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get("email") || "");
    setState("sending");
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "content-type": "application/json", accept: "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Something went wrong. Try again?");
      setState("done");
      setMessage("Thanks. Check your inbox to confirm.");
    } catch (err) {
      setState("error");
      setMessage(err instanceof Error ? err.message : "Something went wrong. Try again?");
    }
  }

  return (
    <form className="cs-subscribe" action="/api/subscribe" method="post" onSubmit={onSubmit}>
      <label htmlFor="cs-email">{line}</label>
      {state === "done" ? (
        <p className="cs-subscribe-status" role="status">{message}</p>
      ) : (
        <div className="cs-subscribe-row">
          <input id="cs-email" className="qp-input" type="email" name="email" required autoComplete="email" placeholder="you@example.com" disabled={state === "sending"} />
          <button className="qp-button" type="submit" disabled={state === "sending"}>
            {state === "sending" ? "Sending" : "Subscribe"}
          </button>
        </div>
      )}
      {state === "error" && <p className="cs-subscribe-status" role="alert">{message}</p>}
    </form>
  );
}

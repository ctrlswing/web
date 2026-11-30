"use client";

import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { Notice } from "./Notice";

type State = "idle" | "sending" | "done" | "error";

// Messages for the no-JavaScript path: /api/subscribe redirects back with ?subscribe=…
const serverMessages: Record<string, string> = {
  invalid: "That email address doesn’t look right.",
  unavailable: "Newsletter signup isn’t live yet. Email jackson@ctrlswing.com instead.",
  error: "Couldn’t save your email right now. Try again shortly.",
  "rate-limited": "Too many attempts. Try again in a few minutes.",
};

type Piece = { char: string; tone: string; x: number; y: number; r: number; d: number };

// Typed confetti (Quiet Page Signup): 16 + and × characters burst from the key once.
// `left` and `right` are the room (px) from the key's centre to the viewport edges, so no
// piece ever drifts off screen and makes the page scroll sideways on a phone.
function burst(left: number, right: number): Piece[] {
  return Array.from({ length: 16 }, (_, i) => {
    const angle = ((20 + Math.random() * 140) * Math.PI) / 180;
    const dist = 40 + Math.random() * 50;
    return {
      char: i % 2 ? "×" : "+",
      tone: i % 3 === 0 ? "qp-confetti-link" : i % 5 === 1 ? "qp-confetti-fg" : "",
      x: Math.round(Math.max(-left / 1.25, Math.min(right / 1.25, Math.cos(angle) * dist))),
      y: Math.round(-Math.sin(angle) * dist),
      r: Math.round(Math.random() * 360 - 180),
      d: Math.round(Math.random() * 60),
    };
  });
}

// Posts to the self-hosted /api/subscribe endpoint (Kit). Works without JavaScript too:
// the plain form POST redirects back to /#newsletter with ?subscribed=1 or ?subscribe=<error>.
export function SubscribeForm({ line, status }: { line: string; status?: string }) {
  const initial: State = status === "subscribed" ? "done" : status && serverMessages[status] ? "error" : "idle";
  const [state, setState] = useState<State>(initial);
  const [message, setMessage] = useState(status ? serverMessages[status] ?? "" : "");
  const [confetti, setConfetti] = useState<{ left: number; top: number; pieces: Piece[] } | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const keyRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!confetti) return;
    const t = window.setTimeout(() => setConfetti(null), 1000);
    return () => window.clearTimeout(t);
  }, [confetti]);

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
      const key = keyRef.current?.getBoundingClientRect();
      const form = formRef.current?.getBoundingClientRect();
      if (key && form && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        const cx = key.left + key.width / 2;
        const room = (edge: number) => Math.max(0, edge - 12);
        setConfetti({
          left: cx - form.left,
          top: key.top - form.top + key.height / 2,
          pieces: burst(room(cx), room(document.documentElement.clientWidth - cx)),
        });
      }
      setState("done");
    } catch (err) {
      setState("error");
      setMessage(err instanceof Error ? err.message : "Something went wrong. Try again shortly.");
    }
  }

  return (
    <form ref={formRef} className="qp-signup" action="/api/subscribe" method="post" onSubmit={onSubmit}>
      <label htmlFor="cs-email">{line}</label>
      {state === "done" ? (
        <>
          <p className="qp-signup-done" role="status">
            You’re in.
          </p>
          <p className="qp-signup-aside">Every email has a one-click unsubscribe.</p>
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
            <button ref={keyRef} className="qp-button" type="submit" disabled={state === "sending"}>
              {state === "sending" ? "Sending" : "Subscribe"}
            </button>
          </div>
          {state === "error" && message && <Notice>{message}</Notice>}
        </>
      )}
      {confetti && (
        <div className="qp-confetti" aria-hidden="true" style={{ left: confetti.left, top: confetti.top }}>
          {confetti.pieces.map((p, i) => (
            <span
              key={i}
              className={p.tone || undefined}
              style={{ "--x": `${p.x}px`, "--y": `${p.y}px`, "--r": `${p.r}deg`, "--d": `${p.d}ms` } as CSSProperties}
            >
              {p.char}
            </span>
          ))}
        </div>
      )}
    </form>
  );
}

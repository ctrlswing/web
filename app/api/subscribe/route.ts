import { NextResponse } from "next/server";

// Self-hosted signup endpoint. Accepts JSON ({ email }) from the enhanced form,
// or a plain form POST when JavaScript is off (then redirects back home).
//
// TODO before launch: store the address and send a confirmation email, e.g.
//   - insert into your own database (Postgres, SQLite, a KV store), and
//   - send a double opt-in link through your mail provider of choice.
// Add rate limiting here too.

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: Request) {
  const isJson = (req.headers.get("content-type") || "").includes("application/json");
  let email = "";
  try {
    email = isJson ? String((await req.json()).email ?? "") : String((await req.formData()).get("email") ?? "");
  } catch {
    // fall through to validation
  }
  email = email.trim().toLowerCase();

  if (!EMAIL.test(email) || email.length > 254) {
    return isJson
      ? NextResponse.json({ error: "That email address doesn't look right." }, { status: 400 })
      : NextResponse.redirect(new URL("/?subscribe=invalid#newsletter", req.url), 303);
  }

  // await saveSubscriber(email); await sendConfirmation(email);

  return isJson
    ? NextResponse.json({ ok: true })
    : NextResponse.redirect(new URL("/?subscribed=1#newsletter", req.url), 303);
}

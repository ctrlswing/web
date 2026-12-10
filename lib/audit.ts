import { site } from "./site";

export const AUDIT_AMOUNT_CENTS = 35000;
export const AUDIT_OFFER_ID = "search-ads-audit";

export type AuditConfig = {
  googleEmail: string;
  microsoftEmail: string;
  notifyEmail: string;
  siteUrl: string;
  intakeUrl: string;
  calendarUrl: string;
};

// Runtime configuration for the Search ads audit flow. Real personal emails live in Vercel
// env vars (never committed); safe fallbacks keep local builds and tests clean.
export function getAuditConfig(): AuditConfig {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL?.trim() || site.url).replace(/\/+$/, "");
  const googleEmail = process.env.AUDIT_GOOGLE_EMAIL?.trim() || site.email;
  const microsoftEmail = process.env.AUDIT_MICROSOFT_EMAIL?.trim() || googleEmail;
  const notifyEmail = process.env.AUDIT_NOTIFY_EMAIL?.trim() || site.email;
  return {
    googleEmail,
    microsoftEmail,
    notifyEmail,
    siteUrl,
    intakeUrl: `${siteUrl}/work/intake`,
    calendarUrl: site.bookingUrl,
  };
}

export function buildAccessInstructionsEmail({
  firstName,
  storeUrl,
  config,
}: {
  firstName?: string;
  storeUrl?: string;
  config: AuditConfig;
}): { subject: string; text: string } {
  const greeting = firstName ? `Hey ${firstName},` : "Hey there,";
  const target = storeUrl ? storeUrl : "your accounts";

  const lines = [
    greeting,
    "",
    `Thanks for booking the audit. Looking forward to digging into ${target}.`,
    "",
    "To make sure I have enough time to run the full teardown before we meet, please send over read-only access at least 3 business days before your call. If access comes in later than that, we'll just move the call out a few days so nothing gets rushed.",
    "",
    "Here is how to connect each platform you use:",
    "",
    "Google Ads (via MCC link)",
    "1. Drop your 10-digit Google Ads Customer ID in the intake form (or reply to this email with it).",
    "2. I will send a manager link request from my MCC.",
    "3. Approve the request under Admin, then Access and security, then Managers. (I only pull read-only data and never touch live spend.)",
    "",
    "Google Merchant Center (if you run Shopping)",
    "1. Click the Settings gear icon, then Access and services, then People and access.",
    `2. Click Add person and enter ${config.googleEmail}.`,
    "3. Select Standard access and save. (Merchant Center doesn't have a read-only role, so Standard is the lowest level. I won't touch or edit anything in there.)",
    "",
    "Microsoft Ads (if applicable)",
    "1. Go to Settings (or Tools), then Account access (or User management).",
    "2. Click Invite user.",
    `3. Enter ${config.microsoftEmail}, choose the Viewer role, and send.`,
    "",
    `If you haven't filled out the 5-minute intake form yet, here is the link again: ${config.intakeUrl}`,
    ...(config.calendarUrl
      ? ["", `And if you haven't grabbed your call slot yet, you can book it here (at least 5 business days out): ${config.calendarUrl}`]
      : []),
    "",
    "What happens next:",
    "Once access and your intake notes are in, I'll reply to confirm everything is connected. You'll get your prioritized written plan 24 hours before our call so you can skim it ahead of time. Then we'll walk through the account live, talk through context, and answer any questions from your team. I'll send the recording right after.",
    "",
    "Reply here if you run into any issues adding me.",
    "",
    site.author,
  ];

  return {
    subject: "Next steps for your search ads audit (access + intake)",
    text: lines.join("\n"),
  };
}

export type IntakeSubmission = {
  name: string;
  email: string;
  siteUrl: string;
  googleAdsCid: string;
  monthlySpend: string;
  mainGoal: string;
  marginsAndPromos: string;
  conversionTracking: string;
  whatsBroken: string;
  attendees: string;
  anythingElse: string;
};

export function buildIntakeEmail(data: IntakeSubmission): { subject: string; text: string } {
  const section = (label: string, value: string) => `${label}\n${value || "(not provided)"}`;

  const lines = [
    `New search ads audit intake from ${data.name} (${data.email})`,
    "",
    section("Site URL:", data.siteUrl),
    "",
    section("Google Ads 10-digit Customer ID (for MCC link):", data.googleAdsCid),
    "",
    section("Rough monthly ad spend:", data.monthlySpend),
    "",
    section("Main goal and key metric:", data.mainGoal),
    "",
    section("Margins, products, and promos:", data.marginsAndPromos),
    "",
    section("Conversion tracking notes:", data.conversionTracking),
    "",
    section("What feels broken, stagnant, or confusing:", data.whatsBroken),
    "",
    section("Who else is joining the call:", data.attendees),
    "",
    section("Anything else:", data.anythingElse),
  ];

  return {
    subject: `Search ads audit intake: ${data.name} (${data.siteUrl})`,
    text: lines.join("\n"),
  };
}

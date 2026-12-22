import { NextResponse } from "next/server";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const TO = process.env.ENQUIRY_TO ?? "hello@fableseo.com";
const FROM = process.env.ENQUIRY_FROM ?? "Fable SEO <onboarding@resend.dev>";
const API = process.env.RESEND_BASE_URL ?? "https://api.resend.com";

type Body = {
  name?: unknown;
  email?: unknown;
  site?: unknown;
  message?: unknown;
  engagement?: unknown;
};

const text = (v: unknown) => (typeof v === "string" ? v.trim() : "");

export async function POST(req: Request) {
  let raw: Body;
  try {
    raw = (await req.json()) as Body;
  } catch {
    return NextResponse.json({ ok: false, code: "bad_request", error: "That note arrived unreadable. Try again." }, { status: 400 });
  }

  const name = text(raw.name);
  const email = text(raw.email);
  const site = text(raw.site);
  const message = text(raw.message).slice(0, 1200);
  const engagement = text(raw.engagement);

  const errors: Record<string, string> = {};
  if (name.length < 2) errors.name = "A name helps me say hello.";
  if (!EMAIL_RE.test(email)) errors.email = "That email doesn't look right.";
  if (site.length < 3) errors.site = "Which site are we talking about?";
  if (Object.keys(errors).length) {
    return NextResponse.json({ ok: false, code: "invalid", errors }, { status: 422 });
  }

  const key = process.env.RESEND_API_KEY;
  if (!key) {
    return NextResponse.json(
      {
        ok: false,
        code: "not_configured",
        error: "This form isn't connected to an inbox yet, so nothing was sent. Write to hello@fableseo.com and it reaches me directly.",
      },
      { status: 503 },
    );
  }

  const lines = [
    `Name: ${name}`,
    `Email: ${email}`,
    `Site: ${site}`,
    engagement ? `Engagement: ${engagement}` : "",
    "",
    message || "(no note written)",
  ].filter(Boolean);

  try {
    const res = await fetch(`${API}/emails`, {
      method: "POST",
      headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
      body: JSON.stringify({
        from: FROM,
        to: [TO],
        reply_to: email,
        subject: `New enquiry: ${site}`,
        text: lines.join("\n"),
      }),
    });
    if (!res.ok) {
      return NextResponse.json(
        {
          ok: false,
          code: "delivery_failed",
          error: "The note didn't get through. It's not you — try again in a minute, or write to hello@fableseo.com.",
        },
        { status: 502 },
      );
    }
  } catch {
    return NextResponse.json(
      {
        ok: false,
        code: "delivery_failed",
        error: "The note didn't get through. It's not you — try again in a minute, or write to hello@fableseo.com.",
      },
      { status: 502 },
    );
  }

  return NextResponse.json({ ok: true, code: "sent" });
}

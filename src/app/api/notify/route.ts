/**
 * POST /api/notify — launch-notification signups.
 *
 * Storage (deliberately minimal for Phase 1):
 *  - If RESEND_API_KEY and RESEND_AUDIENCE_ID are set, the email is added as a
 *    contact to that Resend audience (plain fetch, no SDK dependency).
 *  - Otherwise the signup is logged, visible in Vercel → Project → Logs.
 */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(request: Request) {
  let body: { email?: unknown; company?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  // Honeypot filled → silently accept so bots don't retry.
  if (typeof body.company === "string" && body.company.length > 0) {
    return Response.json({ ok: true });
  }

  const email =
    typeof body.email === "string" ? body.email.trim().toLowerCase() : "";

  if (!email || email.length > 254 || !EMAIL_RE.test(email)) {
    return Response.json(
      { error: "Please enter a valid email address." },
      { status: 400 },
    );
  }

  const apiKey = process.env.RESEND_API_KEY;
  const audienceId = process.env.RESEND_AUDIENCE_ID;

  if (apiKey && audienceId) {
    const res = await fetch(
      `https://api.resend.com/audiences/${audienceId}/contacts`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, unsubscribed: false }),
      },
    );

    if (!res.ok) {
      console.error("[notify] Resend error", res.status, await res.text());
      return Response.json(
        { error: "Couldn't save your email right now. Please try again." },
        { status: 502 },
      );
    }
  } else {
    console.log(`[notify] signup: ${email} at ${new Date().toISOString()}`);
  }

  return Response.json({ ok: true });
}

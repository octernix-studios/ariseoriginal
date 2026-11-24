"use server";

export type NewsletterState = { status: "idle" | "error" | "closed"; message: string };

// Simple, permissive check; the real proof of an address is a confirmation email.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Newsletter sign-up ("The Rise List"). The design includes it, but a mailing
 * list isn't in the agreed scope, so no provider is connected yet. The action
 * validates input and tells the visitor honestly that sign-ups aren't open.
 * When a provider is chosen (e.g. a Resend audience), add the subscribe call here.
 */
export async function subscribe(_prev: NewsletterState, form: FormData): Promise<NewsletterState> {
  const email = String(form.get("email") ?? "").trim();
  if (email.length > 254 || !EMAIL.test(email)) {
    return { status: "error", message: "Enter a valid email address." };
  }
  return { status: "closed", message: "Sign-ups open soon. Follow us on Instagram for new drops until then." };
}

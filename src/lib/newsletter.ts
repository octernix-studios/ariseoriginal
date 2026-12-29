"use server";

import { headers } from "next/headers";
import { after } from "next/server";
import { sendWelcomeEmail } from "./server/email";
import { addSubscriber, removeSubscriber } from "./server/subscribers-sheet";

export type NewsletterState = { status: "idle" | "error" | "done"; message: string };

// Must start with a letter or digit, so an exported list can't carry spreadsheet formulas.
const EMAIL = /^[a-z0-9][^\s@,;<>"]*@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/;

/** Order emails share Resend's daily allowance, so a flood of sign-ups can't use it up. */
const WELCOME_EMAILS_PER_DAY = 40;

/** Sign-ups allowed per visitor (IP). Kept in memory per server, so it slows bots rather than stopping them all. */
const LIMIT = 5;
const WINDOW_MS = 10 * 60_000;
const recent = new Map<string, number[]>();

function isTooFast(ip: string) {
  const now = Date.now();
  if (recent.size > 1000) recent.clear();
  const times = (recent.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.set(ip, [...times, now]);
  return times.length >= LIMIT;
}

const done: NewsletterState = { status: "done", message: "You're on the list. We'll email you when the next drop lands." };

/**
 * Newsletter sign-up ("The Rise List"): saved in the Subscribers tab, then a welcome email.
 * An address that's already on the list gets the same answer, so nobody can check who has joined.
 */
export async function subscribe(_prev: NewsletterState, form: FormData): Promise<NewsletterState> {
  // Hidden field that people never see; bots fill it in.
  if (form.get("website")) return done;

  const email = String(form.get("email") ?? "").trim().toLowerCase();
  if (email.length > 254 || !EMAIL.test(email)) return { status: "error", message: "Enter a valid email address." };

  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  if (isTooFast(ip)) return { status: "error", message: "Too many tries. Please wait a few minutes." };

  try {
    const added = await addSubscriber(email);
    if (added && added.joinedToday < WELCOME_EMAILS_PER_DAY) {
      // The sign-up is already saved, so a failed email is only logged.
      after(() => sendWelcomeEmail(email, added.id).catch(console.error));
    }
    return done;
  } catch (error) {
    console.error(error);
    return { status: "error", message: "We couldn't sign you up just now. Please try again in a minute." };
  }
}

/** The button on /unsubscribe. A click is needed because email scanners open every link. */
export async function unsubscribe(_prev: NewsletterState, form: FormData): Promise<NewsletterState> {
  try {
    return (await removeSubscriber(String(form.get("id") ?? "")))
      ? { status: "done", message: "You're unsubscribed. We won't send you any more newsletters." }
      : { status: "error", message: "This link isn't valid. Email us and we'll take you off the list." };
  } catch (error) {
    console.error(error);
    return { status: "error", message: "Something went wrong. Please try again in a minute." };
  }
}

import { headers } from "next/headers";

/**
 * Tries allowed per visitor (IP) in a time window. Kept in memory per server, so it slows bots
 * rather than stopping them all; Vercel's firewall is the place for a hard limit.
 */
export function rateLimit(limit: number, windowMs = 10 * 60_000) {
  const recent = new Map<string, number[]>();

  return async function isTooFast() {
    // Vercel sets this header itself, so visitors can't fake it there.
    const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
    const now = Date.now();
    if (recent.size > 1000) recent.clear();
    const times = (recent.get(ip) ?? []).filter((t) => now - t < windowMs);
    if (times.length >= limit) return true;
    recent.set(ip, [...times, now]);
    return false;
  };
}

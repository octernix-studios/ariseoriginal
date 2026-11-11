"use client";

import { useState, type FormEvent } from "react";

type Status = "idle" | "loading" | "success" | "error";

export function NotifyForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);

    setStatus("loading");
    setMessage("");

    try {
      const res = await fetch("/api/notify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: data.get("email"),
          company: data.get("company"), // honeypot
        }),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };

      if (!res.ok) {
        setStatus("error");
        setMessage(json.error ?? "Something went wrong. Please try again.");
        return;
      }

      form.reset();
      setStatus("success");
      setMessage("You're on the list. We'll let you know when we launch.");
    } catch {
      setStatus("error");
      setMessage("Network error. Please try again.");
    }
  }

  return (
    <form onSubmit={onSubmit} className="w-full" noValidate>
      <div className="flex flex-col gap-3 sm:flex-row sm:gap-0">
        <label htmlFor="email" className="sr-only">
          Email address
        </label>
        <input
          id="email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          required
          placeholder="Enter your email"
          disabled={status === "loading"}
          className="h-12 w-full rounded-none border border-line bg-white/[0.03] px-4 text-sm text-foreground placeholder:text-muted outline-none transition-colors focus:border-foreground disabled:opacity-60 sm:border-r-0"
        />
        {/* Honeypot: hidden from users, catches naive bots */}
        <input
          type="text"
          name="company"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden
          className="hidden"
        />
        <button
          type="submit"
          disabled={status === "loading"}
          className="h-12 shrink-0 cursor-pointer bg-foreground px-6 text-xs font-semibold uppercase tracking-[0.2em] text-background transition-opacity hover:opacity-85 disabled:cursor-wait disabled:opacity-60"
        >
          {status === "loading" ? "Joining…" : "Notify me"}
        </button>
      </div>

      <p
        role="status"
        aria-live="polite"
        className={`mt-3 min-h-5 text-xs ${
          status === "error" ? "text-red-400" : "text-muted"
        }`}
      >
        {message}
      </p>
    </form>
  );
}

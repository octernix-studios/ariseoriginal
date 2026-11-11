import { NotifyForm } from "@/components/notify-form";
import { siteConfig } from "@/lib/site";

export default function ComingSoonPage() {
  return (
    <main className="relative flex min-h-dvh flex-1 flex-col overflow-hidden px-4 sm:px-8">
      {/* Soft spotlight behind the wordmark */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-1/2 mx-auto h-[36rem] w-[36rem] max-w-full -translate-y-1/2 rounded-full bg-white/[0.04] blur-3xl"
      />

      <header className="relative flex items-center justify-between py-6 text-[11px] font-medium uppercase tracking-[0.3em] text-muted">
        <span>{siteConfig.name}</span>
        <span>India · 2026</span>
      </header>

      <section className="relative mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center py-16 text-center">
        <p className="mb-6 text-[11px] font-medium uppercase tracking-[0.4em] text-muted">
          Something&apos;s coming
        </p>

        <h1 className="text-[clamp(4.5rem,20vw,11rem)] font-black leading-none tracking-[-0.04em]">
          {siteConfig.name}
        </h1>

        <p className="mt-6 text-lg font-medium tracking-tight sm:text-2xl">
          {siteConfig.tagline}
        </p>

        <p className="mt-4 max-w-md text-sm leading-relaxed text-muted sm:text-base">
          Premium compression wear, hoodies, joggers and tees. Built for the
          ones who show up. Be first to know when we drop.
        </p>

        <div className="mt-10 w-full max-w-md">
          <NotifyForm />
        </div>
      </section>

      <footer className="relative flex flex-col items-center justify-between gap-2 border-t border-line py-6 text-xs text-muted sm:flex-row">
        <span>© 2026 {siteConfig.name}. All rights reserved.</span>
        <span className="uppercase tracking-[0.3em]">Launching soon</span>
      </footer>
    </main>
  );
}

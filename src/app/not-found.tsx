import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-1 flex-col items-center justify-center px-4 text-center">
      <p className="text-[11px] font-medium uppercase tracking-[0.4em] text-muted">
        404
      </p>
      <h1 className="mt-4 text-3xl font-bold tracking-tight">Page not found</h1>
      <Link
        href="/"
        className="mt-8 text-xs font-semibold uppercase tracking-[0.2em] underline underline-offset-8"
      >
        Back home
      </Link>
    </main>
  );
}

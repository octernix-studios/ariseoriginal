import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-1 flex-col items-center justify-center px-4 text-center">
      <p className="type-eyebrow text-muted">404</p>
      <h1 className="type-heading mt-4">Page not found</h1>
      <Link href="/" className="type-button mt-8 underline underline-offset-8">
        Back home
      </Link>
    </main>
  );
}

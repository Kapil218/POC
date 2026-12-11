import Link from "next/link";

export default function NotFound() {
  return (
    <main className="container space-y-4">
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Page not found</h1>
      <Link href="/" className="inline-block text-sm font-medium underline underline-offset-4">
        Go home
      </Link>
    </main>
  );
}

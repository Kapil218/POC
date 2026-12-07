import Link from "next/link";

export default function NotFound() {
  return (
    <main className="page-container space-y-4">
      <h1 className="heading-1">Page not found</h1>
      <Link href="/" className="text-link">
        Go home
      </Link>
    </main>
  );
}

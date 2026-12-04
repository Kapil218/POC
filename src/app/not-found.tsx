import Link from "next/link";

export default function NotFound() {
  return (
    <main className="p-4">
      <h1>Page not found</h1>
      <Link href="/">Go home</Link>
    </main>
  );
}

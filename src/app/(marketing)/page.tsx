import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Home" };

export default function HomePage() {
  return (
    <main className="page-container space-y-4">
      <h1 className="heading-1">Home</h1>
      <Link href="/products" className="text-link">
        View products
      </Link>
    </main>
  );
}

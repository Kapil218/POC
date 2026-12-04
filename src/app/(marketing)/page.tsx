import Link from "next/link";

export default function HomePage() {
  return (
    <main className="mx-auto w-full max-w-2xl p-4">
      <h1 className="text-2xl font-semibold">Home</h1>
      <Link href="/products" className="underline">
        View products
      </Link>
    </main>
  );
}

import Link from "next/link";

export default function HomePage() {
  return (
    <section className="space-y-4">
      <h1 className="text-2xl leading-8 font-semibold tracking-tight sm:text-3xl sm:leading-9">
        Home
      </h1>
      <Link
        href="/products"
        className="inline-block text-sm leading-5 font-medium underline underline-offset-4"
      >
        View products
      </Link>
    </section>
  );
}

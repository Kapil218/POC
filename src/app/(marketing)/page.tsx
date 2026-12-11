import type { Metadata } from "next";

export const metadata: Metadata = { title: "Home" };

export default function HomePage() {
  return (
    <main className="container">
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Home</h1>
    </main>
  );
}

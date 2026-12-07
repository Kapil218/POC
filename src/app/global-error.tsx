"use client";

import { Geist } from "next/font/google";
import { useEffect } from "react";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="en" className={`${geistSans.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <main className="page-container flex flex-1 flex-col items-start justify-center gap-4">
          <h2 className="heading-2">Something went wrong.</h2>
          <button type="button" onClick={retry} className="btn">
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}

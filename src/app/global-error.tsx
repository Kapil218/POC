"use client";

export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="bg-background text-foreground flex min-h-full flex-col font-sans">
        <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-start justify-center gap-4 px-4 py-8 sm:px-6 sm:py-10">
          <h2 className="text-xl leading-7 font-semibold tracking-tight">Something went wrong.</h2>
          <button
            type="button"
            onClick={() => retry()}
            className="rounded border px-4 py-2 text-sm leading-5 font-medium"
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}

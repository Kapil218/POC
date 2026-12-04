"use client";

import { useEffect } from "react";

export default function ErrorBoundary({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error); // send to your error tracker
  }, [error]);

  return (
    <div role="alert" className="p-4">
      <h2>Something went wrong.</h2>
      <button onClick={() => retry()} className="rounded border px-4 py-2">
        Try again
      </button>
    </div>
  );
}

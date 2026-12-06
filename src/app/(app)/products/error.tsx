"use client";

import { useEffect } from "react";

export default function ProductsError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error); // send to your error tracker
  }, [error]);

  return (
    <div role="alert" className="space-y-3 py-4">
      <h2 className="text-xl leading-7 font-semibold tracking-tight">Something went wrong.</h2>
      <button
        type="button"
        onClick={() => retry()}
        className="rounded border px-4 py-2 text-sm leading-5 font-medium"
      >
        Try again
      </button>
    </div>
  );
}

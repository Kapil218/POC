"use client";

import { useEffect } from "react";

export default function ErrorBoundary({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error); // send to your error tracker
  }, [error]);

  return (
    <main role="alert" className="page-container space-y-3">
      <h2 className="heading-2">Something went wrong.</h2>
      <button type="button" onClick={retry} className="btn">
        Try again
      </button>
    </main>
  );
}

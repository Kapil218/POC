import type { ReactNode } from "react";

export function PageContainer({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <main className={`mx-auto w-full max-w-2xl px-4 py-8 sm:px-6 sm:py-10 ${className}`.trim()}>
      {children}
    </main>
  );
}

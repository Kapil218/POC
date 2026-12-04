import "server-only";
import { cache } from "react";

export type Session = { userId: string; role: "admin" | "viewer" };

// PLACEHOLDER: replace with your auth provider.
// Fails closed in production; allows a demo admin only under `next dev`.
export const getSession = cache(async (): Promise<Session | null> => {
  if (process.env.NODE_ENV === "development") {
    return { userId: "dev", role: "admin" };
  }
  return null;
});

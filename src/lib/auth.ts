import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { z } from "zod";
import "@/lib/env";

export const ACCESS_COOKIE = "poc_access_token";
export const REFRESH_COOKIE = "poc_refresh_token";

const DEFAULT_ACCESS_TTL = 3600;
const REFRESH_TTL = 60 * 60 * 24 * 30;

export type Session = {
  userId: string;
  email: string;
  role: string;
};

export type AuthTokens = {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
};

const userSchema = z.object({
  id: z.string().min(1),
  email: z.string().optional().default(""),
  role: z.string().optional(),
  app_metadata: z.record(z.string(), z.unknown()).optional(),
});

const tokenResponseSchema = z.object({
  access_token: z.string().min(1),
  refresh_token: z.string().min(1),
  expires_in: z.number().int().positive().optional(),
  user: userSchema,
});

function getAuthConfig(): { url: string; anonKey: string } | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? process.env.SUPABASE_ANON_KEY;
  if (!url || !anonKey) return null;
  return { url: url.replace(/\/+$/, ""), anonKey };
}

function toSession(user: z.infer<typeof userSchema>): Session {
  const appRole = user.app_metadata?.role;
  const role =
    typeof appRole === "string" && appRole.length > 0 ? appRole : (user.role ?? "authenticated");
  return { userId: user.id, email: user.email, role };
}

async function readErrorMessage(res: Response, fallback: string): Promise<string> {
  try {
    const body = (await res.json()) as {
      msg?: string;
      message?: string;
      error_description?: string;
    };
    return body.msg || body.error_description || body.message || fallback;
  } catch {
    return fallback;
  }
}

async function requestToken(
  grantType: "password" | "refresh_token",
  payload: Record<string, string>,
): Promise<
  | { ok: true; session: Session; tokens: AuthTokens }
  | { ok: false; unauthorized: boolean; error: string }
> {
  const config = getAuthConfig();
  if (!config) {
    return {
      ok: false,
      unauthorized: true,
      error: "Authentication service is not configured.",
    };
  }

  try {
    const res = await fetch(`${config.url}/auth/v1/token?grant_type=${grantType}`, {
      method: "POST",
      headers: {
        apikey: config.anonKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      cache: "no-store",
    });

    if (!res.ok) {
      const unauthorized = res.status === 400 || res.status === 401 || res.status === 403;
      const error = unauthorized
        ? await readErrorMessage(res, "Invalid email or password.")
        : "Unable to sign in right now. Please try again.";
      return { ok: false, unauthorized, error };
    }

    const parsed = tokenResponseSchema.safeParse(await res.json());
    if (!parsed.success) {
      return {
        ok: false,
        unauthorized: false,
        error: "Unexpected response from authentication service.",
      };
    }

    return {
      ok: true,
      session: toSession(parsed.data.user),
      tokens: {
        accessToken: parsed.data.access_token,
        refreshToken: parsed.data.refresh_token,
        expiresIn: parsed.data.expires_in ?? DEFAULT_ACCESS_TTL,
      },
    };
  } catch {
    return {
      ok: false,
      unauthorized: false,
      error: "Unable to sign in right now. Please try again.",
    };
  }
}

export function safeNextPath(value: string | null | undefined, fallback = "/account"): string {
  if (
    !value ||
    !value.startsWith("/") ||
    value.startsWith("//") ||
    value === "/login" ||
    value.startsWith("/login?")
  ) {
    return fallback;
  }
  return value;
}

function cookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  };
}

export function writeAuthCookies(
  target: {
    set: (name: string, value: string, options: ReturnType<typeof cookieOptions>) => unknown;
  },
  tokens: AuthTokens,
): void {
  target.set(ACCESS_COOKIE, tokens.accessToken, cookieOptions(tokens.expiresIn));
  target.set(REFRESH_COOKIE, tokens.refreshToken, cookieOptions(REFRESH_TTL));
}

export function wipeAuthCookies(target: {
  set: (name: string, value: string, options: ReturnType<typeof cookieOptions>) => unknown;
}): void {
  target.set(ACCESS_COOKIE, "", cookieOptions(0));
  target.set(REFRESH_COOKIE, "", cookieOptions(0));
}

export function loginWithPassword(email: string, password: string) {
  return requestToken("password", { email, password });
}

export function refreshSessionTokens(refreshToken: string) {
  if (!refreshToken) {
    return Promise.resolve({
      ok: false as const,
      unauthorized: true,
      error: "Missing refresh token.",
    });
  }
  return requestToken("refresh_token", { refresh_token: refreshToken });
}

export async function validateAccessToken(
  accessToken: string,
): Promise<{ ok: true; session: Session } | { ok: false; unauthorized: boolean }> {
  const config = getAuthConfig();
  if (!config || !accessToken) {
    return { ok: false, unauthorized: true };
  }

  try {
    const res = await fetch(`${config.url}/auth/v1/user`, {
      method: "GET",
      headers: {
        apikey: config.anonKey,
        Authorization: `Bearer ${accessToken}`,
      },
      cache: "no-store",
    });

    if (!res.ok) {
      return {
        ok: false,
        unauthorized: res.status === 400 || res.status === 401 || res.status === 403,
      };
    }

    const parsed = userSchema.safeParse(await res.json());
    if (!parsed.success) {
      return { ok: false, unauthorized: false };
    }

    return { ok: true, session: toSession(parsed.data) };
  } catch {
    return { ok: false, unauthorized: false };
  }
}

export async function logoutWithToken(accessToken: string | undefined): Promise<void> {
  const config = getAuthConfig();
  if (!config || !accessToken) return;

  try {
    await fetch(`${config.url}/auth/v1/logout`, {
      method: "POST",
      headers: {
        apikey: config.anonKey,
        Authorization: `Bearer ${accessToken}`,
      },
      cache: "no-store",
    });
  } catch {
    // Clear local cookies even if backend logout fails.
  }
}

export async function setAuthCookies(tokens: AuthTokens): Promise<void> {
  writeAuthCookies(await cookies(), tokens);
}

export async function clearAuthCookies(): Promise<void> {
  wipeAuthCookies(await cookies());
}

export const getSession = cache(async (): Promise<Session | null> => {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get(ACCESS_COOKIE)?.value;
  const refreshToken = cookieStore.get(REFRESH_COOKIE)?.value;

  if (accessToken) {
    const validation = await validateAccessToken(accessToken);
    if (validation.ok) return validation.session;
    if (!validation.unauthorized) return null;
  }

  if (refreshToken) {
    const refreshed = await refreshSessionTokens(refreshToken);
    if (refreshed.ok) return refreshed.session;
  }

  return null;
});

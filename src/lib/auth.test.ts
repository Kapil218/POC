import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { cookieStoreMock } = vi.hoisted(() => ({
  cookieStoreMock: {
    get: vi.fn(),
    set: vi.fn(),
  },
}));

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => cookieStoreMock),
}));

import {
  ACCESS_COOKIE,
  REFRESH_COOKIE,
  clearAuthCookies,
  getSession,
  loginWithPassword,
  logoutWithToken,
  refreshSessionTokens,
  safeNextPath,
  setAuthCookies,
  validateAccessToken,
} from "./auth";
import { proxy } from "../proxy";

const ORIGINAL_ENV = { ...process.env };

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("safeNextPath", () => {
  it("accepts internal paths and rejects external or login loops", () => {
    expect(safeNextPath("/account")).toBe("/account");
    expect(safeNextPath("/account/profile?tab=1")).toBe("/account/profile?tab=1");
    expect(safeNextPath("https://evil.example")).toBe("/account");
    expect(safeNextPath("//evil.example")).toBe("/account");
    expect(safeNextPath("/login")).toBe("/account");
    expect(safeNextPath("/login?next=/account")).toBe("/account");
    expect(safeNextPath(null)).toBe("/account");
  });
});

describe("auth", () => {
  beforeEach(() => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://auth.example.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "test-anon-key";
    cookieStoreMock.get.mockReset();
    cookieStoreMock.set.mockReset();
  });

  afterEach(() => {
    process.env = { ...ORIGINAL_ENV };
    vi.restoreAllMocks();
  });

  it("logs in successfully and handles invalid credentials and API failures", async () => {
    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        jsonResponse({
          access_token: "access-123",
          refresh_token: "refresh-123",
          expires_in: 3600,
          user: { id: "user-1", email: "alice@example.com", app_metadata: { role: "admin" } },
        }),
      )
      .mockResolvedValueOnce(jsonResponse({ msg: "Invalid login credentials" }, 400))
      .mockRejectedValueOnce(new Error("ECONNREFUSED"));

    expect(await loginWithPassword("alice@example.com", "secret123")).toEqual({
      ok: true,
      session: { userId: "user-1", email: "alice@example.com", role: "admin" },
      tokens: { accessToken: "access-123", refreshToken: "refresh-123", expiresIn: 3600 },
    });
    expect(await loginWithPassword("alice@example.com", "wrong")).toEqual({
      ok: false,
      unauthorized: true,
      error: "Invalid login credentials",
    });
    expect(await loginWithPassword("alice@example.com", "secret123")).toEqual({
      ok: false,
      unauthorized: false,
      error: "Unable to sign in right now. Please try again.",
    });
  });

  it("validates and refreshes tokens and handles logout", async () => {
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(jsonResponse({ id: "user-1", email: "alice@example.com" }, 200))
      .mockResolvedValueOnce(jsonResponse({ msg: "JWT expired" }, 401))
      .mockResolvedValueOnce(jsonResponse({ msg: "Server error" }, 502))
      .mockResolvedValueOnce(
        jsonResponse({
          access_token: "new-access",
          refresh_token: "new-refresh",
          expires_in: 1800,
          user: { id: "user-1", email: "alice@example.com", role: "authenticated" },
        }),
      )
      .mockResolvedValueOnce(jsonResponse({ error: "invalid_grant" }, 400))
      .mockResolvedValueOnce(new Response(null, { status: 204 }))
      .mockRejectedValueOnce(new Error("offline"));

    expect(await validateAccessToken("valid")).toEqual({
      ok: true,
      session: { userId: "user-1", email: "alice@example.com", role: "authenticated" },
    });
    expect(await validateAccessToken("expired")).toEqual({ ok: false, unauthorized: true });
    expect(await validateAccessToken("any")).toEqual({ ok: false, unauthorized: false });
    expect(await refreshSessionTokens("valid-refresh")).toEqual({
      ok: true,
      session: { userId: "user-1", email: "alice@example.com", role: "authenticated" },
      tokens: { accessToken: "new-access", refreshToken: "new-refresh", expiresIn: 1800 },
    });
    expect(await refreshSessionTokens("bad-refresh")).toMatchObject({
      ok: false,
      unauthorized: true,
    });

    await logoutWithToken("access-123");
    await logoutWithToken("access-123");
    expect(fetchSpy).toHaveBeenCalledTimes(7);
  });

  it("writes and clears HttpOnly auth cookies and resolves getSession", async () => {
    await setAuthCookies({ accessToken: "acc-1", refreshToken: "ref-1", expiresIn: 3600 });
    expect(cookieStoreMock.set).toHaveBeenCalledWith(
      ACCESS_COOKIE,
      "acc-1",
      expect.objectContaining({ httpOnly: true, sameSite: "lax", path: "/", maxAge: 3600 }),
    );
    expect(cookieStoreMock.set).toHaveBeenCalledWith(
      REFRESH_COOKIE,
      "ref-1",
      expect.objectContaining({ httpOnly: true, sameSite: "lax", path: "/" }),
    );

    await clearAuthCookies();
    expect(cookieStoreMock.set).toHaveBeenCalledWith(
      ACCESS_COOKIE,
      "",
      expect.objectContaining({ maxAge: 0, httpOnly: true }),
    );
    expect(cookieStoreMock.set).toHaveBeenCalledWith(
      REFRESH_COOKIE,
      "",
      expect.objectContaining({ maxAge: 0, httpOnly: true }),
    );

    cookieStoreMock.get.mockImplementation((name: string) =>
      name === ACCESS_COOKIE ? { value: "valid-acc" } : undefined,
    );
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      jsonResponse({ id: "user-1", email: "alice@example.com" }, 200),
    );
    expect(await getSession()).toEqual({
      userId: "user-1",
      email: "alice@example.com",
      role: "authenticated",
    });
  });
});

describe("proxy route protection", () => {
  beforeEach(() => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://auth.example.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "test-anon-key";
  });

  afterEach(() => {
    process.env = { ...ORIGINAL_ENV };
    vi.restoreAllMocks();
  });

  it("redirects unauthenticated users from protected routes to /login", async () => {
    const res = await proxy(new NextRequest("http://localhost:3000/account"));
    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe("http://localhost:3000/login?next=%2Faccount");
  });

  it("allows authenticated users on /account", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      jsonResponse({ id: "user-1", email: "alice@example.com" }, 200),
    );
    const res = await proxy(
      new NextRequest("http://localhost:3000/account", {
        headers: { cookie: `${ACCESS_COOKIE}=valid-access` },
      }),
    );
    expect(res.status).toBe(200);
  });

  it("refreshes expired access token and rotates HttpOnly cookies", async () => {
    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(jsonResponse({ msg: "expired" }, 401))
      .mockResolvedValueOnce(
        jsonResponse({
          access_token: "fresh-access",
          refresh_token: "fresh-refresh",
          expires_in: 3600,
          user: { id: "user-1", email: "alice@example.com" },
        }),
      );

    const res = await proxy(
      new NextRequest("http://localhost:3000/account", {
        headers: { cookie: `${ACCESS_COOKIE}=old-access; ${REFRESH_COOKIE}=old-refresh` },
      }),
    );
    expect(res.status).toBe(200);
    const setCookies = res.headers.getSetCookie();
    expect(
      setCookies.some(
        (c) => c.startsWith(`${ACCESS_COOKIE}=fresh-access`) && c.includes("HttpOnly"),
      ),
    ).toBe(true);
    expect(
      setCookies.some(
        (c) => c.startsWith(`${REFRESH_COOKIE}=fresh-refresh`) && c.includes("HttpOnly"),
      ),
    ).toBe(true);
  });

  it("clears cookies and redirects to /login on invalid refresh token", async () => {
    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(jsonResponse({ msg: "expired" }, 401))
      .mockResolvedValueOnce(jsonResponse({ error: "invalid_grant" }, 400));

    const res = await proxy(
      new NextRequest("http://localhost:3000/account", {
        headers: { cookie: `${ACCESS_COOKIE}=old-access; ${REFRESH_COOKIE}=bad-refresh` },
      }),
    );
    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe("http://localhost:3000/login?next=%2Faccount");
    const setCookies = res.headers.getSetCookie();
    expect(
      setCookies.some((c) => c.startsWith(`${ACCESS_COOKIE}=;`) && c.includes("Max-Age=0")),
    ).toBe(true);
    expect(
      setCookies.some((c) => c.startsWith(`${REFRESH_COOKIE}=;`) && c.includes("Max-Age=0")),
    ).toBe(true);
  });

  it("redirects authenticated users away from /login and allows unauthenticated users", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      jsonResponse({ id: "user-1", email: "alice@example.com" }, 200),
    );
    const authRes = await proxy(
      new NextRequest("http://localhost:3000/login?next=%2Faccount", {
        headers: { cookie: `${ACCESS_COOKIE}=valid-access` },
      }),
    );
    expect(authRes.status).toBe(307);
    expect(authRes.headers.get("location")).toBe("http://localhost:3000/account");

    const anonRes = await proxy(new NextRequest("http://localhost:3000/login"));
    expect(anonRes.status).toBe(200);
  });

  it("fails closed on /account when backend auth API fails", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValueOnce(new Error("network down"));
    const res = await proxy(
      new NextRequest("http://localhost:3000/account", {
        headers: { cookie: `${ACCESS_COOKIE}=valid-access` },
      }),
    );
    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toContain("http://localhost:3000/login?");
    expect(res.headers.get("location")).toContain("error=");
  });
});

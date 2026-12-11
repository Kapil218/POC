import { NextResponse, type NextRequest } from "next/server";
import {
  ACCESS_COOKIE,
  REFRESH_COOKIE,
  refreshSessionTokens,
  safeNextPath,
  validateAccessToken,
  wipeAuthCookies,
  writeAuthCookies,
  type AuthTokens,
} from "@/lib/auth";

type AuthResolution = {
  authenticated: boolean;
  refreshedTokens: AuthTokens | null;
  clearCookies: boolean;
  apiError: boolean;
};

async function resolveSession(request: NextRequest): Promise<AuthResolution> {
  const accessToken = request.cookies.get(ACCESS_COOKIE)?.value;
  const refreshToken = request.cookies.get(REFRESH_COOKIE)?.value;

  if (accessToken) {
    const validation = await validateAccessToken(accessToken);
    if (validation.ok) {
      return { authenticated: true, refreshedTokens: null, clearCookies: false, apiError: false };
    }
    if (!validation.unauthorized) {
      return { authenticated: false, refreshedTokens: null, clearCookies: false, apiError: true };
    }
  }

  if (refreshToken) {
    const refreshed = await refreshSessionTokens(refreshToken);
    if (refreshed.ok) {
      return {
        authenticated: true,
        refreshedTokens: refreshed.tokens,
        clearCookies: false,
        apiError: false,
      };
    }
    return {
      authenticated: false,
      refreshedTokens: null,
      clearCookies: refreshed.unauthorized,
      apiError: !refreshed.unauthorized,
    };
  }

  return {
    authenticated: false,
    refreshedTokens: null,
    clearCookies: Boolean(accessToken),
    apiError: false,
  };
}

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const result = await resolveSession(request);

  if (pathname === "/login") {
    if (result.authenticated) {
      const target = safeNextPath(request.nextUrl.searchParams.get("next"), "/account");
      const response = NextResponse.redirect(new URL(target, request.url));
      if (result.refreshedTokens) writeAuthCookies(response.cookies, result.refreshedTokens);
      return response;
    }

    const response = NextResponse.next();
    if (result.clearCookies) wipeAuthCookies(response.cookies);
    return response;
  }

  if (result.authenticated) {
    if (result.refreshedTokens) {
      request.cookies.set(ACCESS_COOKIE, result.refreshedTokens.accessToken);
      request.cookies.set(REFRESH_COOKIE, result.refreshedTokens.refreshToken);
      const response = NextResponse.next({ request });
      writeAuthCookies(response.cookies, result.refreshedTokens);
      return response;
    }
    return NextResponse.next();
  }

  const loginUrl = new URL("/login", request.url);
  loginUrl.searchParams.set("next", pathname + search);
  if (result.apiError) {
    loginUrl.searchParams.set("error", "Unable to verify your session. Please try again.");
  }

  const response = NextResponse.redirect(loginUrl);
  if (result.clearCookies) wipeAuthCookies(response.cookies);
  return response;
}

export const config = { matcher: ["/account/:path*", "/login"] };

import { NextResponse, type NextRequest } from "next/server";

// Cheap, optimistic check only. Real authorization lives in actions and queries.
export function proxy(request: NextRequest) {
  if (!request.cookies.has("session")) {
    return NextResponse.redirect(new URL("/", request.url));
  }
  return NextResponse.next();
}

export const config = { matcher: ["/account/:path*"] };

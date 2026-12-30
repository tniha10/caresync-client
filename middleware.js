import { getSessionCookie } from "better-auth/cookies";
import { NextResponse } from "next/server";

// Fast session-cookie check at the edge. Role authorization is enforced by
// useAuthGuard and validated on every API request by the Express JWT middleware.
export function middleware(request) {
  const { pathname } = request.nextUrl;
  const cookie = getSessionCookie(request);

  if (!cookie) {
    const signInUrl = new URL("/sign-in", request.url);
    signInUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(signInUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/profile/:path*", "/payment/:path*"],
};

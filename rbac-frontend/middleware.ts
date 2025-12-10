// middleware.ts (repo root, NOT inside src/)
import { auth } from "@/auth";
import { NextResponse } from "next/server";

export default auth((req) => {
  const { nextUrl } = req;
  
  // Check for NextAuth session OR backend SSO token in cookies
  const hasNextAuthSession = !!req.auth;
  const hasBackendToken = !!req.cookies.get("access_token")?.value;
  const isLoggedIn = hasNextAuthSession || hasBackendToken;

  const publicRoutes = ["/", "/login", "/signup", "/forgot-password", "/auth/callback"];
  const isPublic =
    publicRoutes.includes(nextUrl.pathname) ||
    publicRoutes.some((r) => nextUrl.pathname.startsWith(r));

  // Allow all API routes to pass through
  if (nextUrl.pathname.startsWith("/api")) {
    return NextResponse.next();
  }

  // Redirect authenticated users away from public pages (except callback)
  if (isLoggedIn && isPublic && !nextUrl.pathname.startsWith("/auth/callback")) {
    return NextResponse.redirect(new URL("/dashboard", nextUrl));
  }

  // Redirect unauthenticated users to login
  if (!isLoggedIn && !isPublic) {
    return NextResponse.redirect(new URL("/login", nextUrl));
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/((?!api|_next/static|_next/image|favicon.ico).*)",
  ],
};

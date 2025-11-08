import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { auth } from "@/lib/auth";

const PROTECTED_PATHS = ["/dashboard", "/upload", "/review", "/suppliers", "/settings"];

const isProtectedPath = (pathname: string) =>
  PROTECTED_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`));

export default auth((req) => {
  const { nextUrl } = req as NextRequest & { auth?: unknown };
  const isAuthenticated = Boolean(req.auth);
  const isAuthPage = nextUrl.pathname.startsWith("/login");

  if (!isAuthenticated && isProtectedPath(nextUrl.pathname)) {
    const redirectUrl = new URL("/login", nextUrl);
    redirectUrl.searchParams.set("callbackUrl", nextUrl.pathname + nextUrl.search);
    return NextResponse.redirect(redirectUrl);
  }

  if (isAuthenticated && isAuthPage) {
    return NextResponse.redirect(new URL("/dashboard", nextUrl));
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/upload",
    "/upload/:path*",
    "/review/:path*",
    "/suppliers/:path*",
    "/settings/:path*",
    "/login",
  ],
};

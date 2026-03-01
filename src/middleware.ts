import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const token = request.cookies.get("token")?.value;
  const { pathname } = request.nextUrl;

  // Public paths that don't require authentication
  const publicPaths = [
    "/",
    "/login",
    "/register",
    "/forgot-password",
    "/terms",
    "/privacy",
    "/support",
    "/auto-login",
  ];
  const isPublicPath = publicPaths.some(
    (path) => pathname === path || pathname.startsWith("/api"),
  );

  // If no token and trying to access protected route
  if (!token && !isPublicPath) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // If has token and trying to access login page
  if (token && pathname === "/login") {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    "/((?!_next/static|_next/image|favicon.ico|fonts/|.*\\.png$|.*\\.jpg$|.*\\.svg$|.*\\.otf$|.*\\.ttf$|.*\\.woff$|.*\\.woff2$|.*\\.avif$).*)",
  ],
};

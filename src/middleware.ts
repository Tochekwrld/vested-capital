import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "vested_capital_super_secret_jwt_key_2026_secure"
);

const PROTECTED_USER = ["/dashboard", "/plans", "/deposit", "/withdrawal", "/referral", "/bonus", "/transactions", "/profile"];
const PROTECTED_ADMIN = ["/admin/dashboard"];
const PUBLIC_ONLY = ["/login", "/signup", "/forgot-password"];

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const userToken = req.cookies.get("vc_session")?.value;
  const adminToken = req.cookies.get("vc_admin_session")?.value;

  // Admin routes
  if (PROTECTED_ADMIN.some((p) => pathname.startsWith(p))) {
    if (!adminToken) {
      return NextResponse.redirect(new URL("/admin/login", req.url));
    }
    try {
      await jwtVerify(adminToken, JWT_SECRET);
    } catch {
      return NextResponse.redirect(new URL("/admin/login", req.url));
    }
    return NextResponse.next();
  }

  // User protected routes
  if (PROTECTED_USER.some((p) => pathname.startsWith(p))) {
    if (!userToken) {
      return NextResponse.redirect(new URL("/login", req.url));
    }
    try {
      await jwtVerify(userToken, JWT_SECRET);
    } catch {
      return NextResponse.redirect(new URL("/login", req.url));
    }
    return NextResponse.next();
  }

  // Already logged-in users shouldn't see login/signup
  if (PUBLIC_ONLY.some((p) => pathname === p)) {
    if (userToken) {
      try {
        await jwtVerify(userToken, JWT_SECRET);
        return NextResponse.redirect(new URL("/dashboard", req.url));
      } catch {
        // Token invalid, allow access to login page
      }
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/plans/:path*",
    "/deposit/:path*",
    "/withdrawal/:path*",
    "/referral/:path*",
    "/bonus/:path*",
    "/transactions/:path*",
    "/profile/:path*",
    "/admin/dashboard/:path*",
    "/login",
    "/signup",
    "/forgot-password",
  ],
};

import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";

const JWT_SECRET = process.env.JWT_SECRET || "vested_capital_super_secret_jwt_key_2026_secure";
const COOKIE_NAME = "vc_session";

export interface SessionUser {
  id: string;
  email: string;
  displayName: string;
  fullName: string;
  isActive: boolean;
  isSuspended: boolean;
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function createToken(payload: SessionUser): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });
}

export function verifyToken(token: string): SessionUser | null {
  try {
    return jwt.verify(token, JWT_SECRET) as SessionUser;
  } catch {
    return null;
  }
}

export async function getSession(): Promise<SessionUser | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    if (!token) return null;
    const user = verifyToken(token);
    if (!user) return null;
    return user;
  } catch {
    return null;
  }
}

export async function getFullUser(userId: string) {
  const result = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  return result[0] || null;
}

export async function setSessionCookie(user: SessionUser): Promise<void> {
  const token = createToken(user);
  const cookieStore = await cookies();
  // Use lax for same-site navigation; secure only in production HTTPS
  const isProduction = process.env.NODE_ENV === "production";
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "lax" : "lax",
    maxAge: 60 * 60 * 24 * 7,
    path: "/",
  });
}

export async function clearSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

export function generateReferralCode(displayName: string): string {
  const clean = displayName.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8);
  const suffix = Math.floor(Math.random() * 900 + 100).toString();
  return `${clean}${suffix}`;
}

export function generateReferenceCode(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let code = "VC";
  for (let i = 0; i < 8; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

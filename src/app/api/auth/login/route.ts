import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { verifyPassword, setSessionCookie } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required" }, { status: 400 });
    }

    const [user] = await db.select().from(users).where(eq(users.email, email.toLowerCase())).limit(1);

    if (!user) {
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    }

    // Check lockout
    if (user.lockedUntil && new Date() < new Date(user.lockedUntil)) {
      const remaining = Math.ceil((new Date(user.lockedUntil).getTime() - Date.now()) / 1000 / 60);
      return NextResponse.json({ error: `Account locked. Try again in ${remaining} minute(s).` }, { status: 429 });
    }

    // Check suspension
    if (user.isSuspended) {
      return NextResponse.json({ error: "Your account has been suspended. Contact support." }, { status: 403 });
    }

    const valid = await verifyPassword(password, user.passwordHash);

    if (!valid) {
      const attempts = (user.failedLoginAttempts || 0) + 1;
      const updates: Record<string, unknown> = { failedLoginAttempts: attempts };

      if (attempts >= 5) {
        const lockUntil = new Date(Date.now() + 2 * 60 * 1000); // 2 minutes
        updates.lockedUntil = lockUntil;
        updates.failedLoginAttempts = 0;
        await db.update(users).set(updates).where(eq(users.id, user.id));
        return NextResponse.json({ error: "Too many failed attempts. Account locked for 2 minutes." }, { status: 429 });
      }

      await db.update(users).set(updates).where(eq(users.id, user.id));
      return NextResponse.json({ error: `Invalid email or password. ${5 - attempts} attempt(s) remaining.` }, { status: 401 });
    }

    // Reset failed attempts
    await db.update(users).set({ failedLoginAttempts: 0, lockedUntil: null }).where(eq(users.id, user.id));

    const sessionUser = {
      id: user.id,
      email: user.email,
      displayName: user.displayName,
      fullName: user.fullName,
      isActive: user.isActive ?? false,
      isSuspended: user.isSuspended ?? false,
    };

    await setSessionCookie(sessionUser);

    return NextResponse.json({ success: true, user: sessionUser });
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json({ error: "Login failed. Please try again." }, { status: 500 });
  }
}

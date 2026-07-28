import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { db } from "@/db";
import { users, telegramVerifications } from "@/db/schema";
import { eq } from "drizzle-orm";
import { hashPassword, verifyPassword } from "@/lib/auth";
import crypto from "crypto";

export async function PATCH(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const { action } = body;

    const [user] = await db.select().from(users).where(eq(users.id, session.id)).limit(1);
    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

    if (action === "update_profile") {
      const { displayName, phone } = body;
      if (!displayName || !phone) return NextResponse.json({ error: "Display name and phone required" }, { status: 400 });

      await db.update(users).set({ displayName, phone }).where(eq(users.id, session.id));
      return NextResponse.json({ success: true });
    }

    if (action === "change_password") {
      const { currentPassword, newPassword } = body;
      const valid = await verifyPassword(currentPassword, user.passwordHash);
      if (!valid) return NextResponse.json({ error: "Current password is incorrect" }, { status: 400 });
      if (newPassword.length < 8) return NextResponse.json({ error: "New password must be at least 8 characters" }, { status: 400 });
      const hash = await hashPassword(newPassword);
      await db.update(users).set({ passwordHash: hash }).where(eq(users.id, session.id));
      return NextResponse.json({ success: true });
    }

    if (action === "generate_telegram_code") {
      const code = Math.floor(100000 + Math.random() * 900000).toString();
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
      await db.insert(telegramVerifications).values({
        userId: session.id,
        code,
        expiresAt,
        verified: false,
      });
      return NextResponse.json({ success: true, code });
    }

    if (action === "delete_account") {
      const { password } = body;
      const valid = await verifyPassword(password, user.passwordHash);
      if (!valid) return NextResponse.json({ error: "Incorrect password" }, { status: 400 });
      await db.update(users).set({ isSuspended: true, email: `deleted_${Date.now()}_${user.email}` }).where(eq(users.id, session.id));
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch (err) {
    console.error("Profile update error:", err);
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }
}

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { users, referrals, transactions, platformSettings } from "@/db/schema";
import { eq, or } from "drizzle-orm";
import { hashPassword, generateReferralCode, setSessionCookie } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const { fullName, displayName, email, phone, password, referredBy } = await req.json();

    if (!fullName || !displayName || !email || !phone || !password) {
      return NextResponse.json({ error: "All fields are required" }, { status: 400 });
    }

    if (password.length < 8) {
      return NextResponse.json({ error: "Password must be at least 8 characters" }, { status: 400 });
    }

    // Check maintenance mode
    const maintenance = await db.select().from(platformSettings).where(eq(platformSettings.key, "maintenance_mode")).limit(1);
    if (maintenance[0]?.value === "true") {
      return NextResponse.json({ error: "Platform is under maintenance. Please try again later." }, { status: 503 });
    }

    // Check existing user
    const existing = await db.select().from(users).where(
      or(eq(users.email, email.toLowerCase()), eq(users.displayName, displayName))
    ).limit(1);

    if (existing.length > 0) {
      if (existing[0].email === email.toLowerCase()) {
        return NextResponse.json({ error: "Email already registered" }, { status: 400 });
      }
      return NextResponse.json({ error: "Display name already taken" }, { status: 400 });
    }

    const passwordHash = await hashPassword(password);
    const referralCode = generateReferralCode(displayName);

    // Find referrer
    let referrerId: string | null = null;
    let referrerUser = null;
    if (referredBy && referredBy !== "ADMIN") {
      const referrer = await db.select().from(users).where(eq(users.referralCode, referredBy.toUpperCase())).limit(1);
      if (referrer[0]) {
        referrerId = referrer[0].id;
        referrerUser = referrer[0];
      }
    }

    const [newUser] = await db.insert(users).values({
      fullName,
      displayName,
      email: email.toLowerCase(),
      phone,
      passwordHash,
      referralCode,
      referredBy: referredBy || "ADMIN",
      bonusBalance: "3000",
      emailVerified: true, // disabled for launch
    }).returning();

    // Create referral record
    if (referrerId && newUser) {
      await db.insert(referrals).values({
        referrerId,
        referredId: newUser.id,
        referralCode: referredBy,
        bonusAmount: "0",
        status: "pending",
      });
    }

    // Welcome bonus transaction
    await db.insert(transactions).values({
      userId: newUser.id,
      type: "bonus",
      amount: "3000",
      description: "Welcome bonus – automatically added to your account",
      status: "completed",
      reference: `WELCOME-${newUser.id.slice(0, 8).toUpperCase()}`,
    });

    const sessionUser = {
      id: newUser.id,
      email: newUser.email,
      displayName: newUser.displayName,
      fullName: newUser.fullName,
      isActive: newUser.isActive ?? false,
      isSuspended: newUser.isSuspended ?? false,
    };

    await setSessionCookie(sessionUser);

    return NextResponse.json({ success: true, user: sessionUser });
  } catch (err) {
    console.error("Signup error:", err);
    return NextResponse.json({ error: "Registration failed. Please try again." }, { status: 500 });
  }
}

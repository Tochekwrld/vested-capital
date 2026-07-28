import { NextResponse } from "next/server";
import { getSession, getFullUser } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await getFullUser(session.id);
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

  return NextResponse.json({
    id: user.id,
    fullName: user.fullName,
    displayName: user.displayName,
    email: user.email,
    phone: user.phone,
    telegramId: user.telegramId,
    referralCode: user.referralCode,
    referredBy: user.referredBy,
    mainBalance: user.mainBalance,
    bonusBalance: user.bonusBalance,
    depositBalance: user.depositBalance,
    referralBalance: user.referralBalance,
    firstPlan: user.firstPlan,
    isActive: user.isActive,
    isSuspended: user.isSuspended,
    createdAt: user.createdAt,
  });
}

import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { db } from "@/db";
import { users, userPlans, plans, transactions, referrals } from "@/db/schema";
import { eq, desc, and, sql } from "drizzle-orm";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [user] = await db.select().from(users).where(eq(users.id, session.id)).limit(1);
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

  // Active plans with plan details
  const activePlans = await db
    .select({
      id: userPlans.id,
      status: userPlans.status,
      activatedAt: userPlans.activatedAt,
      totalEarned: userPlans.totalEarned,
      daysActive: userPlans.daysActive,
      planName: plans.name,
      tier: plans.tier,
      dailyEarning: plans.dailyEarning,
      weeklyEarning: plans.weeklyEarning,
      minWithdrawal: plans.minWithdrawal,
      depositAmount: plans.depositAmount,
    })
    .from(userPlans)
    .innerJoin(plans, eq(userPlans.planId, plans.id))
    .where(and(eq(userPlans.userId, session.id), eq(userPlans.status, "active")));

  // Recent transactions
  const recentTx = await db
    .select()
    .from(transactions)
    .where(eq(transactions.userId, session.id))
    .orderBy(desc(transactions.createdAt))
    .limit(5);

  // Referral stats
  const referralStats = await db
    .select({
      total: sql<number>`count(*)::int`,
      paid: sql<number>`count(*) filter (where status = 'paid')::int`,
      pending: sql<number>`count(*) filter (where status = 'pending')::int`,
      totalEarnings: sql<string>`coalesce(sum(bonus_amount),0)::text`,
    })
    .from(referrals)
    .where(eq(referrals.referrerId, session.id));

  return NextResponse.json({
    user: {
      mainBalance: user.mainBalance,
      bonusBalance: user.bonusBalance,
      depositBalance: user.depositBalance,
      referralBalance: user.referralBalance,
      isActive: user.isActive,
      firstPlan: user.firstPlan,
      displayName: user.displayName,
      referralCode: user.referralCode,
    },
    activePlans,
    recentTransactions: recentTx,
    referralStats: referralStats[0] || { total: 0, paid: 0, pending: 0, totalEarnings: "0" },
  });
}

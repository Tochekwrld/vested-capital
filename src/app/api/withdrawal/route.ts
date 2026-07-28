import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { db } from "@/db";
import { withdrawals, userPlans, plans, users, transactions } from "@/db/schema";
import { eq, and, desc } from "drizzle-orm";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  // Get active plans with their earnings and min withdrawal
  const activePlans = await db
    .select({
      userPlanId: userPlans.id,
      totalEarned: userPlans.totalEarned,
      planName: plans.name,
      tier: plans.tier,
      minWithdrawal: plans.minWithdrawal,
    })
    .from(userPlans)
    .innerJoin(plans, eq(userPlans.planId, plans.id))
    .where(and(eq(userPlans.userId, session.id), eq(userPlans.status, "active")));

  // Get withdrawal history
  const history = await db
    .select()
    .from(withdrawals)
    .where(eq(withdrawals.userId, session.id))
    .orderBy(desc(withdrawals.createdAt))
    .limit(20);

  const [user] = await db.select().from(users).where(eq(users.id, session.id)).limit(1);

  return NextResponse.json({
    activePlans,
    history,
    mainBalance: user?.mainBalance || "0",
    referralBalance: user?.referralBalance || "0",
  });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { userPlanId, amount, accountName, bankName, accountNumber } = await req.json();

    if (!userPlanId || !amount || !accountName || !bankName || !accountNumber) {
      return NextResponse.json({ error: "All fields are required" }, { status: 400 });
    }

    const numAmount = parseFloat(amount);

    // Verify plan exists and belongs to user
    const [userPlan] = await db
      .select({
        id: userPlans.id,
        totalEarned: userPlans.totalEarned,
        minWithdrawal: plans.minWithdrawal,
        planName: plans.name,
      })
      .from(userPlans)
      .innerJoin(plans, eq(userPlans.planId, plans.id))
      .where(and(eq(userPlans.id, userPlanId), eq(userPlans.userId, session.id), eq(userPlans.status, "active")))
      .limit(1);

    if (!userPlan) {
      return NextResponse.json({ error: "Plan not found" }, { status: 404 });
    }

    const minW = parseFloat(userPlan.minWithdrawal as string);
    const totalEarned = parseFloat(userPlan.totalEarned as string);

    if (totalEarned < minW) {
      return NextResponse.json({
        error: `Minimum withdrawal for this plan is ₦${minW.toLocaleString()}. You've earned ₦${totalEarned.toLocaleString()} so far.`
      }, { status: 400 });
    }

    if (numAmount > totalEarned) {
      return NextResponse.json({ error: "Withdrawal amount exceeds available earnings for this plan" }, { status: 400 });
    }

    const [withdrawal] = await db.insert(withdrawals).values({
      userId: session.id,
      userPlanId,
      amount: amount.toString(),
      accountName,
      bankName,
      accountNumber,
      status: "pending",
    }).returning();

    // Record transaction
    await db.insert(transactions).values({
      userId: session.id,
      type: "withdrawal",
      amount: amount.toString(),
      description: `Withdrawal request – ${userPlan.planName}`,
      status: "pending",
      reference: `WD-${withdrawal.id.slice(0, 8).toUpperCase()}`,
    });

    return NextResponse.json({ success: true, withdrawalId: withdrawal.id });
  } catch (err) {
    console.error("Withdrawal error:", err);
    return NextResponse.json({ error: "Failed to submit withdrawal" }, { status: 500 });
  }
}

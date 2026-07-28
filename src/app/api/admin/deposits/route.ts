import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { db } from "@/db";
import { deposits, users, userPlans, transactions, adminLogs, referrals } from "@/db/schema";
import { eq, desc, and, sql } from "drizzle-orm";

export async function GET(req: NextRequest) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status") || "pending";

  const rows = await db
    .select({
      id: deposits.id,
      amount: deposits.amount,
      referenceCode: deposits.referenceCode,
      screenshotPath: deposits.screenshotPath,
      status: deposits.status,
      adminNote: deposits.adminNote,
      verifiedBy: deposits.verifiedBy,
      createdAt: deposits.createdAt,
      verifiedAt: deposits.verifiedAt,
      planId: deposits.planId,
      userId: deposits.userId,
      displayName: users.displayName,
      email: users.email,
      fullName: users.fullName,
    })
    .from(deposits)
    .innerJoin(users, eq(deposits.userId, users.id))
    .where(eq(deposits.status, status))
    .orderBy(desc(deposits.createdAt))
    .limit(50);

  return NextResponse.json({ deposits: rows });
}

export async function PATCH(req: NextRequest) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { depositId, action, reason } = await req.json();

  const [deposit] = await db.select().from(deposits).where(eq(deposits.id, depositId)).limit(1);
  if (!deposit) return NextResponse.json({ error: "Deposit not found" }, { status: 404 });

  if (action === "verify") {
    // Update deposit
    await db.update(deposits).set({
      status: "verified",
      verifiedBy: admin.username,
      verifiedAt: new Date(),
    }).where(eq(deposits.id, depositId));

    // Update deposit balance
    await db.update(users).set({
      depositBalance: sql`deposit_balance + ${deposit.amount}`,
      isActive: true,
    }).where(eq(users.id, deposit.userId));

    // Create user plan record
    await db.insert(userPlans).values({
      userId: deposit.userId,
      planId: deposit.planId,
      status: "active",
      activatedAt: new Date(),
      totalEarned: "0",
      daysActive: 0,
    });

    // Get plan info
    const { plans } = await import("@/db/schema");
    const [plan] = await db.select().from(plans).where(eq(plans.id, deposit.planId)).limit(1);

    // Update first_plan if not set
    const [user] = await db.select().from(users).where(eq(users.id, deposit.userId)).limit(1);
    if (!user.firstPlan && plan) {
      await db.update(users).set({ firstPlan: plan.tier }).where(eq(users.id, deposit.userId));
    }

    // Update transaction status
    await db.update(transactions).set({ status: "completed" })
      .where(and(eq(transactions.userId, deposit.userId), eq(transactions.reference, deposit.referenceCode)));

    // Pay referral bonus if applicable
    const [referral] = await db.select().from(referrals).where(eq(referrals.referredId, deposit.userId)).limit(1);
    if (referral && referral.status === "pending" && !user.firstPlan) {
      const bonus = parseFloat(plan?.referralBonus as string) || 150;

      await db.update(referrals).set({
        status: "paid",
        bonusAmount: bonus.toString(),
        paidAt: new Date(),
      }).where(eq(referrals.id, referral.id));

      await db.update(users).set({
        referralBalance: sql`referral_balance + ${bonus}`,
      }).where(eq(users.id, referral.referrerId));

      await db.insert(transactions).values({
        userId: referral.referrerId,
        type: "referral_bonus",
        amount: bonus.toString(),
        description: `Referral bonus from ${user.displayName}'s plan activation`,
        status: "completed",
        reference: `REF-${deposit.referenceCode}`,
      });
    }

    await db.insert(adminLogs).values({
      adminUsername: admin.username,
      action: "verify_deposit",
      targetUser: deposit.userId,
      details: `Verified deposit ₦${deposit.amount} (ref: ${deposit.referenceCode})`,
    });

    return NextResponse.json({ success: true });
  }

  if (action === "reject") {
    await db.update(deposits).set({
      status: "rejected",
      verifiedBy: admin.username,
      adminNote: reason || "Rejected by admin",
      verifiedAt: new Date(),
    }).where(eq(deposits.id, depositId));

    await db.update(transactions).set({ status: "rejected" })
      .where(and(eq(transactions.userId, deposit.userId), eq(transactions.reference, deposit.referenceCode)));

    await db.insert(adminLogs).values({
      adminUsername: admin.username,
      action: "reject_deposit",
      targetUser: deposit.userId,
      details: `Rejected deposit ₦${deposit.amount} – Reason: ${reason}`,
    });

    return NextResponse.json({ success: true });
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}

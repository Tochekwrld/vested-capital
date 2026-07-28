import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { db } from "@/db";
import { withdrawals, users, userPlans, transactions, adminLogs } from "@/db/schema";
import { eq, desc, and, sql } from "drizzle-orm";

export async function GET(req: NextRequest) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status") || "pending";

  const rows = await db
    .select({
      id: withdrawals.id,
      amount: withdrawals.amount,
      accountName: withdrawals.accountName,
      bankName: withdrawals.bankName,
      accountNumber: withdrawals.accountNumber,
      status: withdrawals.status,
      adminNote: withdrawals.adminNote,
      createdAt: withdrawals.createdAt,
      processedAt: withdrawals.processedAt,
      userId: withdrawals.userId,
      userPlanId: withdrawals.userPlanId,
      displayName: users.displayName,
      email: users.email,
    })
    .from(withdrawals)
    .innerJoin(users, eq(withdrawals.userId, users.id))
    .where(eq(withdrawals.status, status))
    .orderBy(desc(withdrawals.createdAt))
    .limit(50);

  return NextResponse.json({ withdrawals: rows });
}

export async function PATCH(req: NextRequest) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { withdrawalId, action, reason } = await req.json();

  const [withdrawal] = await db.select().from(withdrawals).where(eq(withdrawals.id, withdrawalId)).limit(1);
  if (!withdrawal) return NextResponse.json({ error: "Withdrawal not found" }, { status: 404 });

  if (action === "approve") {
    await db.update(withdrawals).set({
      status: "approved",
      processedAt: new Date(),
    }).where(eq(withdrawals.id, withdrawalId));

    // Deduct from user plan total earned
    await db.update(userPlans).set({
      totalEarned: sql`total_earned - ${withdrawal.amount}`,
    }).where(eq(userPlans.id, withdrawal.userPlanId));

    // Deduct from main balance
    await db.update(users).set({
      mainBalance: sql`main_balance - ${withdrawal.amount}`,
    }).where(eq(users.id, withdrawal.userId));

    // Update transaction
    await db.update(transactions).set({ status: "completed" })
      .where(and(eq(transactions.userId, withdrawal.userId), eq(transactions.type, "withdrawal")));

    await db.insert(adminLogs).values({
      adminUsername: admin.username,
      action: "approve_withdrawal",
      targetUser: withdrawal.userId,
      details: `Approved withdrawal ₦${withdrawal.amount} to ${withdrawal.accountName} (${withdrawal.bankName})`,
    });

    return NextResponse.json({ success: true });
  }

  if (action === "reject") {
    await db.update(withdrawals).set({
      status: "rejected",
      adminNote: reason || "Rejected by admin",
      processedAt: new Date(),
    }).where(eq(withdrawals.id, withdrawalId));

    await db.update(transactions).set({ status: "rejected" })
      .where(and(eq(transactions.userId, withdrawal.userId), eq(transactions.type, "withdrawal")));

    await db.insert(adminLogs).values({
      adminUsername: admin.username,
      action: "reject_withdrawal",
      targetUser: withdrawal.userId,
      details: `Rejected withdrawal ₦${withdrawal.amount} – Reason: ${reason}`,
    });

    return NextResponse.json({ success: true });
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}

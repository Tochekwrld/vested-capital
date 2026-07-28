import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { db } from "@/db";
import { users, deposits, withdrawals, transactions, userPlans, referrals } from "@/db/schema";
import { sql, eq, desc } from "drizzle-orm";

export async function GET() {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [stats] = await db.select({
    totalUsers: sql<number>`count(distinct ${users.id})::int`,
    activeUsers: sql<number>`count(distinct ${users.id}) filter (where ${users.isActive} = true)::int`,
    suspendedUsers: sql<number>`count(distinct ${users.id}) filter (where ${users.isSuspended} = true)::int`,
  }).from(users);

  const [depositStats] = await db.select({
    totalDeposits: sql<string>`coalesce(sum(amount) filter (where status='verified'),0)::text`,
    pendingDeposits: sql<number>`count(*) filter (where status='pending')::int`,
  }).from(deposits);

  const [withdrawalStats] = await db.select({
    totalWithdrawals: sql<string>`coalesce(sum(amount) filter (where status='approved'),0)::text`,
    pendingWithdrawals: sql<number>`count(*) filter (where status='pending')::int`,
  }).from(withdrawals);

  const [earningStats] = await db.select({
    totalEarnings: sql<string>`coalesce(sum(amount) filter (where type='earning'),0)::text`,
  }).from(transactions);

  const [referralStats] = await db.select({
    totalReferrals: sql<number>`count(*)::int`,
  }).from(referrals);

  const recentActivity = await db
    .select({
      id: transactions.id,
      type: transactions.type,
      amount: transactions.amount,
      status: transactions.status,
      description: transactions.description,
      createdAt: transactions.createdAt,
      userId: transactions.userId,
      displayName: users.displayName,
    })
    .from(transactions)
    .innerJoin(users, eq(transactions.userId, users.id))
    .orderBy(desc(transactions.createdAt))
    .limit(10);

  return NextResponse.json({
    stats: {
      ...stats,
      ...depositStats,
      ...withdrawalStats,
      ...earningStats,
      ...referralStats,
    },
    recentActivity,
  });
}

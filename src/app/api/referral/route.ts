import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { db } from "@/db";
import { referrals, users } from "@/db/schema";
import { eq, sql } from "drizzle-orm";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [user] = await db.select().from(users).where(eq(users.id, session.id)).limit(1);

  // Get all referrals
  const myReferrals = await db
    .select({
      id: referrals.id,
      referredId: referrals.referredId,
      status: referrals.status,
      bonusAmount: referrals.bonusAmount,
      createdAt: referrals.createdAt,
      paidAt: referrals.paidAt,
      displayName: users.displayName,
      isActive: users.isActive,
      emailVerified: users.emailVerified,
    })
    .from(referrals)
    .innerJoin(users, eq(referrals.referredId, users.id))
    .where(eq(referrals.referrerId, session.id));

  const stats = await db
    .select({
      total: sql<number>`count(*)::int`,
      verified: sql<number>`count(*) filter (where ${users.isActive} = true)::int`,
      pending: sql<number>`count(*) filter (where ${users.isActive} = false)::int`,
      totalEarnings: sql<string>`coalesce(sum(${referrals.bonusAmount}),0)::text`,
    })
    .from(referrals)
    .innerJoin(users, eq(referrals.referredId, users.id))
    .where(eq(referrals.referrerId, session.id));

  return NextResponse.json({
    referralCode: user?.referralCode,
    referralBalance: user?.referralBalance || "0",
    firstPlan: user?.firstPlan,
    stats: stats[0],
    referrals: myReferrals,
  });
}

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { userPlans, plans, users, transactions } from "@/db/schema";
import { eq, and, sql } from "drizzle-orm";

// This endpoint should be called by a cron job every 24 hours
// Protect with a secret key
const CRON_SECRET = process.env.CRON_SECRET || "vested_cron_secret_2026";

export async function POST(req: NextRequest) {
  const authHeader = req.headers.get("authorization");
  if (authHeader !== `Bearer ${CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return await processEarnings();
}

// Also allow GET for easy cron service integration
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const secret = searchParams.get("secret");
  if (secret !== CRON_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return await processEarnings();
}

async function processEarnings() {
  try {
    // Get all active plans
    const activePlans = await db
      .select({
        userPlanId: userPlans.id,
        userId: userPlans.userId,
        planId: userPlans.planId,
        totalEarned: userPlans.totalEarned,
        daysActive: userPlans.daysActive,
        lastEarningAt: userPlans.lastEarningAt,
        activatedAt: userPlans.activatedAt,
        dailyEarning: plans.dailyEarning,
        planName: plans.name,
      })
      .from(userPlans)
      .innerJoin(plans, eq(userPlans.planId, plans.id))
      .where(eq(userPlans.status, "active"));

    let processed = 0;
    const now = new Date();

    for (const up of activePlans) {
      // Check if 24 hours have passed since last earning (or activation)
      const lastTime = up.lastEarningAt ? new Date(up.lastEarningAt) : new Date(up.activatedAt!);
      const hoursSince = (now.getTime() - lastTime.getTime()) / 1000 / 3600;

      if (hoursSince < 23) continue; // Not yet time

      const daily = parseFloat(up.dailyEarning as string);
      const currentEarned = parseFloat(up.totalEarned as string) || 0;
      const newEarned = currentEarned + daily;
      const newDays = (up.daysActive || 0) + 1;

      // Update user plan
      await db.update(userPlans).set({
        totalEarned: newEarned.toString(),
        daysActive: newDays,
        lastEarningAt: now,
      }).where(eq(userPlans.id, up.userPlanId));

      // Update user's main balance
      await db
        .update(users)
        .set({ mainBalance: sql`main_balance + ${daily}` })
        .where(eq(users.id, up.userId));

      // Record transaction
      await db.insert(transactions).values({
        userId: up.userId,
        type: "earning",
        amount: daily.toString(),
        description: `Daily AI trading return – ${up.planName} (Day ${newDays})`,
        status: "completed",
        reference: `EARN-${up.userPlanId.slice(0, 8)}-D${newDays}`,
      });

      processed++;
    }

    return NextResponse.json({ success: true, processed, timestamp: now.toISOString() });
  } catch (err) {
    console.error("Daily earnings cron error:", err);
    return NextResponse.json({ error: "Cron failed", detail: String(err) }, { status: 500 });
  }
}

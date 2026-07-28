import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { db } from "@/db";
import { bonusClaims, users, userPlans, transactions } from "@/db/schema";
import { eq, and, desc } from "drizzle-orm";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [user] = await db.select().from(users).where(eq(users.id, session.id)).limit(1);
  if (!user) return NextResponse.json({ error: "Not found" }, { status: 404 });

  // Check if user has an active plan (needed to claim bonus)
  const [activePlan] = await db
    .select({ activatedAt: userPlans.activatedAt, id: userPlans.id })
    .from(userPlans)
    .where(and(eq(userPlans.userId, session.id), eq(userPlans.status, "active")))
    .orderBy(desc(userPlans.activatedAt))
    .limit(1);

  // Check eligibility: must have active plan and 24h must have passed
  let eligible = false;
  let hoursRemaining = 0;
  let reason = "no_plan";

  if (activePlan?.activatedAt) {
    const hoursSince = (Date.now() - new Date(activePlan.activatedAt).getTime()) / 1000 / 3600;
    if (hoursSince >= 24) {
      eligible = true;
      reason = "eligible";
    } else {
      hoursRemaining = Math.ceil(24 - hoursSince);
      reason = "waiting";
    }
  }

  // Get last active claim (to show expiry)
  const [activeClaim] = await db
    .select()
    .from(bonusClaims)
    .where(and(eq(bonusClaims.userId, session.id), eq(bonusClaims.status, "active")))
    .orderBy(desc(bonusClaims.createdAt))
    .limit(1);

  // History
  const history = await db
    .select()
    .from(bonusClaims)
    .where(eq(bonusClaims.userId, session.id))
    .orderBy(desc(bonusClaims.createdAt))
    .limit(20);

  return NextResponse.json({
    eligible,
    reason,
    hoursRemaining,
    bonusBalance: user.bonusBalance,
    activeClaim: activeClaim || null,
    history,
  });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const [user] = await db.select().from(users).where(eq(users.id, session.id)).limit(1);
    if (!user) return NextResponse.json({ error: "Not found" }, { status: 404 });

    const [activePlan] = await db
      .select({ activatedAt: userPlans.activatedAt })
      .from(userPlans)
      .where(and(eq(userPlans.userId, session.id), eq(userPlans.status, "active")))
      .orderBy(desc(userPlans.activatedAt))
      .limit(1);

    if (!activePlan?.activatedAt) {
      return NextResponse.json({ error: "No active plan found" }, { status: 400 });
    }

    const hoursSince = (Date.now() - new Date(activePlan.activatedAt).getTime()) / 1000 / 3600;
    if (hoursSince < 24) {
      return NextResponse.json({ error: "Bonus not yet available. Wait 24 hours after plan activation." }, { status: 400 });
    }

    const bonusAmount = 3000;
    const expiresAt = new Date(Date.now() + 48 * 60 * 60 * 1000); // 48 hours

    await db.insert(bonusClaims).values({
      userId: session.id,
      amount: bonusAmount.toString(),
      status: "active",
      expiresAt,
    });

    const currentBonus = parseFloat(user.bonusBalance as string) || 0;
    await db.update(users).set({
      bonusBalance: (currentBonus + bonusAmount).toString(),
    }).where(eq(users.id, session.id));

    await db.insert(transactions).values({
      userId: session.id,
      type: "bonus",
      amount: bonusAmount.toString(),
      description: "Bonus claim – 48hr expiry applies",
      status: "completed",
      reference: `BONUS-${Date.now()}`,
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Bonus claim error:", err);
    return NextResponse.json({ error: "Failed to claim bonus" }, { status: 500 });
  }
}

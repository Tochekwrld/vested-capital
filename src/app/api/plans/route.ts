import { NextResponse } from "next/server";
import { db } from "@/db";
import { plans, userPlans } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  const allPlans = await db.select().from(plans).where(eq(plans.isActive, true));

  let activePlanIds: number[] = [];
  if (session) {
    const active = await db
      .select({ planId: userPlans.planId })
      .from(userPlans)
      .where(and(eq(userPlans.userId, session.id), eq(userPlans.status, "active")));
    activePlanIds = active.map((p) => p.planId);
  }

  return NextResponse.json({ plans: allPlans, activePlanIds });
}

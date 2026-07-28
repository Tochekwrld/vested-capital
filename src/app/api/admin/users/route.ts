import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { db } from "@/db";
import { users, adminLogs } from "@/db/schema";
import { eq, or, ilike, sql, desc } from "drizzle-orm";

export async function GET(req: NextRequest) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (admin.role !== "super") return NextResponse.json({ error: "Access denied" }, { status: 403 });

  const { searchParams } = new URL(req.url);
  const search = searchParams.get("search") || "";

  let rows;
  if (search) {
    rows = await db.select({
      id: users.id,
      displayName: users.displayName,
      fullName: users.fullName,
      email: users.email,
      phone: users.phone,
      mainBalance: users.mainBalance,
      bonusBalance: users.bonusBalance,
      referralBalance: users.referralBalance,
      isActive: users.isActive,
      isSuspended: users.isSuspended,
      firstPlan: users.firstPlan,
      createdAt: users.createdAt,
    }).from(users)
      .where(
        or(
          ilike(users.displayName, `%${search}%`),
          ilike(users.email, `%${search}%`),
          ilike(users.fullName, `%${search}%`),
          ilike(users.phone, `%${search}%`),
        )
      )
      .orderBy(desc(users.createdAt))
      .limit(50);
  } else {
    rows = await db.select({
      id: users.id,
      displayName: users.displayName,
      fullName: users.fullName,
      email: users.email,
      phone: users.phone,
      mainBalance: users.mainBalance,
      bonusBalance: users.bonusBalance,
      referralBalance: users.referralBalance,
      isActive: users.isActive,
      isSuspended: users.isSuspended,
      firstPlan: users.firstPlan,
      createdAt: users.createdAt,
    }).from(users).orderBy(desc(users.createdAt)).limit(100);
  }

  return NextResponse.json({ users: rows });
}

export async function PATCH(req: NextRequest) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (admin.role !== "super") return NextResponse.json({ error: "Access denied" }, { status: 403 });

  const { userId, action } = await req.json();

  if (action === "suspend") {
    await db.update(users).set({ isSuspended: true }).where(eq(users.id, userId));
    await db.insert(adminLogs).values({
      adminUsername: admin.username,
      action: "suspend_user",
      targetUser: userId,
      details: "User suspended",
    });
    return NextResponse.json({ success: true });
  }

  if (action === "unsuspend") {
    await db.update(users).set({ isSuspended: false }).where(eq(users.id, userId));
    await db.insert(adminLogs).values({
      adminUsername: admin.username,
      action: "unsuspend_user",
      targetUser: userId,
      details: "User unsuspended",
    });
    return NextResponse.json({ success: true });
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}

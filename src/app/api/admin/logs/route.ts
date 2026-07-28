import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { db } from "@/db";
import { adminLogs } from "@/db/schema";
import { desc } from "drizzle-orm";

export async function GET() {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (admin.role !== "super") return NextResponse.json({ error: "Access denied" }, { status: 403 });

  const logs = await db.select().from(adminLogs).orderBy(desc(adminLogs.createdAt)).limit(200);
  return NextResponse.json({ logs });
}

export async function DELETE() {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (admin.role !== "super") return NextResponse.json({ error: "Access denied" }, { status: 403 });

  await db.delete(adminLogs);
  return NextResponse.json({ success: true });
}

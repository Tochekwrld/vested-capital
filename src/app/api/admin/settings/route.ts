import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { db } from "@/db";
import { platformSettings, adminLogs } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function GET() {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (admin.role !== "super") return NextResponse.json({ error: "Access denied" }, { status: 403 });

  const settings = await db.select().from(platformSettings);
  const map: Record<string, string> = {};
  for (const s of settings) map[s.key] = s.value;

  return NextResponse.json({ settings: map });
}

export async function PATCH(req: NextRequest) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (admin.role !== "super") return NextResponse.json({ error: "Access denied" }, { status: 403 });

  const { updates } = await req.json() as { updates: Record<string, string> };

  for (const [key, value] of Object.entries(updates)) {
    const existing = await db.select().from(platformSettings).where(eq(platformSettings.key, key)).limit(1);
    if (existing.length > 0) {
      await db.update(platformSettings).set({ value, updatedAt: new Date() }).where(eq(platformSettings.key, key));
    } else {
      await db.insert(platformSettings).values({ key, value });
    }
  }

  await db.insert(adminLogs).values({
    adminUsername: admin.username,
    action: "update_settings",
    details: `Updated settings: ${Object.keys(updates).join(", ")}`,
  });

  return NextResponse.json({ success: true });
}

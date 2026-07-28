import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { db } from "@/db";
import { transactions } from "@/db/schema";
import { eq, and, desc, sql, ilike, or } from "drizzle-orm";

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type") || "all";
  const status = searchParams.get("status") || "all";
  const period = searchParams.get("period") || "all";
  const search = searchParams.get("search") || "";
  const page = parseInt(searchParams.get("page") || "1");
  const limit = 15;
  const offset = (page - 1) * limit;

  const conditions = [eq(transactions.userId, session.id)];

  if (type !== "all") conditions.push(eq(transactions.type, type));
  if (status !== "all") conditions.push(eq(transactions.status, status));

  if (period === "week") {
    conditions.push(sql`${transactions.createdAt} >= now() - interval '7 days'`);
  } else if (period === "month") {
    conditions.push(sql`${transactions.createdAt} >= date_trunc('month', now())`);
  } else if (period === "year") {
    conditions.push(sql`${transactions.createdAt} >= date_trunc('year', now())`);
  }

  let query = db.select().from(transactions).where(and(...conditions)).orderBy(desc(transactions.createdAt));

  // Get total count
  const [countRow] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(transactions)
    .where(and(...conditions));

  const rows = await db
    .select()
    .from(transactions)
    .where(and(...conditions))
    .orderBy(desc(transactions.createdAt))
    .limit(limit)
    .offset(offset);

  // Filter by search client-side (small dataset)
  const filtered = search
    ? rows.filter((r) =>
        r.reference?.toLowerCase().includes(search.toLowerCase()) ||
        r.amount?.toString().includes(search)
      )
    : rows;

  return NextResponse.json({
    transactions: filtered,
    total: countRow?.count || 0,
    page,
    totalPages: Math.ceil((countRow?.count || 0) / limit),
  });
}

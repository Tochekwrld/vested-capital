import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { db } from "@/db";
import { deposits, transactions, platformSettings } from "@/db/schema";
import { eq } from "drizzle-orm";
import { generateReferenceCode } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const formData = await req.formData();
    const planId = formData.get("planId") as string;
    const amount = formData.get("amount") as string;
    const screenshot = formData.get("screenshot") as File | null;

    if (!planId || !amount || !screenshot) {
      return NextResponse.json({ error: "Plan, amount, and screenshot are required" }, { status: 400 });
    }

    // Validate file size (max 5MB)
    if (screenshot.size > 5 * 1024 * 1024) {
      return NextResponse.json({ error: "Screenshot must be under 5MB" }, { status: 400 });
    }

    // Convert screenshot to base64 and store in DB (persistent across deploys)
    const bytes = await screenshot.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const base64 = buffer.toString("base64");
    const mimeType = screenshot.type || "image/jpeg";
    const screenshotData = `data:${mimeType};base64,${base64}`;

    const referenceCode = generateReferenceCode();

    const [deposit] = await db.insert(deposits).values({
      userId: session.id,
      planId: parseInt(planId),
      amount,
      referenceCode,
      screenshotPath: screenshotData, // stored as base64 data URI
      status: "pending",
    }).returning();

    // Add pending transaction
    await db.insert(transactions).values({
      userId: session.id,
      type: "deposit",
      amount,
      description: `Deposit submission for plan #${planId}`,
      status: "pending",
      reference: referenceCode,
    });

    return NextResponse.json({ success: true, depositId: deposit.id, referenceCode });
  } catch (err) {
    console.error("Deposit error:", err);
    return NextResponse.json({ error: "Failed to submit deposit" }, { status: 500 });
  }
}

export async function GET() {
  // Get bank details from settings
  const settings = await db.select().from(platformSettings);
  const get = (key: string) => settings.find((s) => s.key === key)?.value || "";

  return NextResponse.json({
    accountName: get("bank_account_name") || "EMEKA ANSAH",
    bankName: get("bank_name") || "SMARTCASH PSB",
    accountNumber: get("bank_account_number") || "9125462671",
  });
}

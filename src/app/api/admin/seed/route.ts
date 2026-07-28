import { NextResponse } from "next/server";
import { db } from "@/db";
import { plans, platformSettings } from "@/db/schema";
import { PLAN_DATA } from "@/lib/plans";
import { sql } from "drizzle-orm";

export async function POST() {
  try {
    // Seed plans (only if empty)
    const existing = await db.select().from(plans).limit(1);
    if (existing.length === 0) {
      for (const plan of PLAN_DATA) {
        await db.insert(plans).values({
          tier: plan.tier,
          name: plan.name,
          depositAmount: plan.depositAmount.toString(),
          bonusAmount: plan.bonusAmount.toString(),
          activatedAmount: plan.activatedAmount.toString(),
          dailyEarning: plan.dailyEarning.toString(),
          weeklyEarning: plan.weeklyEarning.toString(),
          minWithdrawal: plan.minWithdrawal.toString(),
          referralBonus: plan.referralBonus.toString(),
          isActive: true,
        });
      }
    }

    // Seed platform settings
    const defaultSettings = [
      { key: "bank_account_name", value: "EMEKA ANSAH" },
      { key: "bank_name", value: "SMARTCASH PSB" },
      { key: "bank_account_number", value: "9125462671" },
      { key: "master_link_active", value: "true" },
      { key: "maintenance_mode", value: "false" },
      { key: "registration_open", value: "true" },
      { key: "telegram_channel_link", value: "https://t.me/vestedcapital" },
      { key: "telegram_bot_link", value: "https://t.me/vestedcapital_bot" },
      { key: "bot_token", value: "" },
      { key: "bonus_amount", value: "3000" },
    ];

    for (const setting of defaultSettings) {
      await db
        .insert(platformSettings)
        .values(setting)
        .onConflictDoNothing();
    }

    return NextResponse.json({ success: true, message: "Database seeded successfully" });
  } catch (err) {
    console.error("Seed error:", err);
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

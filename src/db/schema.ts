import {
  pgTable,
  text,
  numeric,
  boolean,
  timestamp,
  serial,
  integer,
  uuid,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

// ─── USERS ────────────────────────────────────────────────────────────────────
export const users = pgTable("users", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  fullName: text("full_name").notNull(),
  displayName: text("display_name").notNull().unique(),
  email: text("email").notNull().unique(),
  phone: text("phone").notNull(),
  passwordHash: text("password_hash").notNull(),
  telegramId: text("telegram_id").default(""),
  referredBy: text("referred_by").default("ADMIN"),
  referralCode: text("referral_code").notNull().unique(),
  mainBalance: numeric("main_balance", { precision: 15, scale: 2 }).default("0"),
  bonusBalance: numeric("bonus_balance", { precision: 15, scale: 2 }).default("3000"),
  depositBalance: numeric("deposit_balance", { precision: 15, scale: 2 }).default("0"),
  referralBalance: numeric("referral_balance", { precision: 15, scale: 2 }).default("0"),
  firstPlan: text("first_plan").default(""),
  isActive: boolean("is_active").default(false),
  isSuspended: boolean("is_suspended").default(false),
  emailVerified: boolean("email_verified").default(false),
  resetToken: text("reset_token").default(""),
  resetTokenExpiry: timestamp("reset_token_expiry"),
  failedLoginAttempts: integer("failed_login_attempts").default(0),
  lockedUntil: timestamp("locked_until"),
  createdAt: timestamp("created_at").default(sql`now()`),
});

// ─── PLANS ────────────────────────────────────────────────────────────────────
export const plans = pgTable("plans", {
  id: serial("id").primaryKey(),
  tier: text("tier").notNull(),
  name: text("name").notNull(),
  depositAmount: numeric("deposit_amount", { precision: 15, scale: 2 }).notNull(),
  bonusAmount: numeric("bonus_amount", { precision: 15, scale: 2 }).default("3000"),
  activatedAmount: numeric("activated_amount", { precision: 15, scale: 2 }).notNull(),
  dailyEarning: numeric("daily_earning", { precision: 15, scale: 2 }).notNull(),
  weeklyEarning: numeric("weekly_earning", { precision: 15, scale: 2 }).notNull(),
  minWithdrawal: numeric("min_withdrawal", { precision: 15, scale: 2 }).notNull(),
  referralBonus: numeric("referral_bonus", { precision: 15, scale: 2 }).notNull(),
  isActive: boolean("is_active").default(true),
});

// ─── USER PLANS ───────────────────────────────────────────────────────────────
export const userPlans = pgTable("user_plans", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: uuid("user_id").references(() => users.id).notNull(),
  planId: integer("plan_id").references(() => plans.id).notNull(),
  status: text("status").default("pending"), // pending/active/completed/cancelled
  activatedAt: timestamp("activated_at"),
  totalEarned: numeric("total_earned", { precision: 15, scale: 2 }).default("0"),
  daysActive: integer("days_active").default(0),
  lastEarningAt: timestamp("last_earning_at"),
  createdAt: timestamp("created_at").default(sql`now()`),
});

// ─── DEPOSITS ─────────────────────────────────────────────────────────────────
export const deposits = pgTable("deposits", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: uuid("user_id").references(() => users.id).notNull(),
  planId: integer("plan_id").references(() => plans.id).notNull(),
  amount: numeric("amount", { precision: 15, scale: 2 }).notNull(),
  referenceCode: text("reference_code").notNull().unique(),
  screenshotPath: text("screenshot_path").default(""),
  status: text("status").default("pending"), // pending/verified/rejected
  verifiedBy: text("verified_by").default(""),
  adminNote: text("admin_note").default(""),
  createdAt: timestamp("created_at").default(sql`now()`),
  verifiedAt: timestamp("verified_at"),
});

// ─── WITHDRAWALS ──────────────────────────────────────────────────────────────
export const withdrawals = pgTable("withdrawals", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: uuid("user_id").references(() => users.id).notNull(),
  userPlanId: uuid("user_plan_id").references(() => userPlans.id).notNull(),
  amount: numeric("amount", { precision: 15, scale: 2 }).notNull(),
  accountName: text("account_name").notNull(),
  bankName: text("bank_name").notNull(),
  accountNumber: text("account_number").notNull(),
  status: text("status").default("pending"), // pending/approved/rejected
  adminNote: text("admin_note").default(""),
  createdAt: timestamp("created_at").default(sql`now()`),
  processedAt: timestamp("processed_at"),
});

// ─── TRANSACTIONS ─────────────────────────────────────────────────────────────
export const transactions = pgTable("transactions", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: uuid("user_id").references(() => users.id).notNull(),
  type: text("type").notNull(), // deposit/withdrawal/earning/referral_bonus/bonus
  amount: numeric("amount", { precision: 15, scale: 2 }).notNull(),
  description: text("description").default(""),
  status: text("status").default("completed"), // completed/pending/rejected
  reference: text("reference").default(""),
  createdAt: timestamp("created_at").default(sql`now()`),
});

// ─── REFERRALS ────────────────────────────────────────────────────────────────
export const referrals = pgTable("referrals", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  referrerId: uuid("referrer_id").references(() => users.id).notNull(),
  referredId: uuid("referred_id").references(() => users.id).notNull(),
  referralCode: text("referral_code").notNull(),
  bonusAmount: numeric("bonus_amount", { precision: 15, scale: 2 }).default("0"),
  status: text("status").default("pending"), // pending/paid
  createdAt: timestamp("created_at").default(sql`now()`),
  paidAt: timestamp("paid_at"),
});

// ─── BONUS CLAIMS ─────────────────────────────────────────────────────────────
export const bonusClaims = pgTable("bonus_claims", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: uuid("user_id").references(() => users.id).notNull(),
  amount: numeric("amount", { precision: 15, scale: 2 }).default("3000"),
  status: text("status").default("active"), // active/expired/used
  expiresAt: timestamp("expires_at").notNull(),
  usedAt: timestamp("used_at"),
  createdAt: timestamp("created_at").default(sql`now()`),
});

// ─── PLATFORM SETTINGS ────────────────────────────────────────────────────────
export const platformSettings = pgTable("platform_settings", {
  id: serial("id").primaryKey(),
  key: text("key").notNull().unique(),
  value: text("value").notNull(),
  updatedAt: timestamp("updated_at").default(sql`now()`),
});

// ─── ADMIN LOGS ───────────────────────────────────────────────────────────────
export const adminLogs = pgTable("admin_logs", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  adminUsername: text("admin_username").notNull(),
  action: text("action").notNull(),
  targetUser: uuid("target_user"),
  details: text("details").default(""),
  createdAt: timestamp("created_at").default(sql`now()`),
});

// ─── TELEGRAM VERIFICATIONS ───────────────────────────────────────────────────
export const telegramVerifications = pgTable("telegram_verifications", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: uuid("user_id").references(() => users.id).notNull(),
  code: text("code").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  verified: boolean("verified").default(false),
  createdAt: timestamp("created_at").default(sql`now()`),
});

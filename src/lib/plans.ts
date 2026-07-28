export const PLAN_DATA = [
  // REGULAR CAPITAL
  {
    tier: "Regular Capital",
    name: "Regular A",
    depositAmount: 2000,
    bonusAmount: 3000,
    activatedAmount: 5000,
    dailyEarning: 200,
    weeklyEarning: 1400,
    minWithdrawal: 12000,
    referralBonus: 150,
  },
  {
    tier: "Regular Capital",
    name: "Regular B",
    depositAmount: 5000,
    bonusAmount: 3000,
    activatedAmount: 8000,
    dailyEarning: 350,
    weeklyEarning: 2450,
    minWithdrawal: 12000,
    referralBonus: 150,
  },
  {
    tier: "Regular Capital",
    name: "Regular C",
    depositAmount: 10000,
    bonusAmount: 3000,
    activatedAmount: 13000,
    dailyEarning: 450,
    weeklyEarning: 3150,
    minWithdrawal: 12000,
    referralBonus: 150,
  },
  // VIP CAPITAL
  {
    tier: "VIP Capital",
    name: "VIP A",
    depositAmount: 12000,
    bonusAmount: 3000,
    activatedAmount: 15000,
    dailyEarning: 600,
    weeklyEarning: 4200,
    minWithdrawal: 20000,
    referralBonus: 250,
  },
  {
    tier: "VIP Capital",
    name: "VIP B",
    depositAmount: 15000,
    bonusAmount: 3000,
    activatedAmount: 18000,
    dailyEarning: 700,
    weeklyEarning: 4900,
    minWithdrawal: 20000,
    referralBonus: 250,
  },
  {
    tier: "VIP Capital",
    name: "VIP C",
    depositAmount: 20000,
    bonusAmount: 3000,
    activatedAmount: 23000,
    dailyEarning: 900,
    weeklyEarning: 6300,
    minWithdrawal: 20000,
    referralBonus: 250,
  },
  // SHAREHOLDER CAPITAL
  {
    tier: "Shareholder Capital",
    name: "Shareholder A",
    depositAmount: 23000,
    bonusAmount: 3000,
    activatedAmount: 26000,
    dailyEarning: 1200,
    weeklyEarning: 8400,
    minWithdrawal: 35000,
    referralBonus: 400,
  },
  {
    tier: "Shareholder Capital",
    name: "Shareholder B",
    depositAmount: 25000,
    bonusAmount: 3000,
    activatedAmount: 28000,
    dailyEarning: 1500,
    weeklyEarning: 10500,
    minWithdrawal: 35000,
    referralBonus: 400,
  },
  {
    tier: "Shareholder Capital",
    name: "Shareholder C",
    depositAmount: 30000,
    bonusAmount: 3000,
    activatedAmount: 33000,
    dailyEarning: 1700,
    weeklyEarning: 11900,
    minWithdrawal: 35000,
    referralBonus: 400,
  },
  // CEO CAPITAL
  {
    tier: "CEO Capital",
    name: "CEO",
    depositAmount: 37000,
    bonusAmount: 3000,
    activatedAmount: 40000,
    dailyEarning: 2000,
    weeklyEarning: 14000,
    minWithdrawal: 50000,
    referralBonus: 600,
  },
];

export const TIER_COLORS: Record<string, string> = {
  "Regular Capital": "#00d4aa",
  "VIP Capital": "#0094ff",
  "Shareholder Capital": "#9b59b6",
  "CEO Capital": "#f39c12",
};

export const TIER_MIN_WITHDRAWAL: Record<string, number> = {
  "Regular Capital": 12000,
  "VIP Capital": 20000,
  "Shareholder Capital": 35000,
  "CEO Capital": 50000,
};

export function formatNaira(amount: number | string): string {
  const num = typeof amount === "string" ? parseFloat(amount) : amount;
  return `₦${num.toLocaleString("en-NG", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
}

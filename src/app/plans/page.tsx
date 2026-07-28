"use client";
import { useState, useEffect } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import TradingChart from "@/components/TradingChart";
import Link from "next/link";
import { formatNaira, TIER_COLORS } from "@/lib/plans";

interface Plan {
  id: number; tier: string; name: string;
  depositAmount: string; bonusAmount: string; activatedAmount: string;
  dailyEarning: string; weeklyEarning: string; minWithdrawal: string; referralBonus: string;
}

export default function PlansPage() {
  const [user, setUser] = useState<{ displayName: string; email: string; isActive: boolean } | null>(null);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [activePlanIds, setActivePlanIds] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const meRes = await fetch("/api/auth/me");
      if (!meRes.ok) { window.location.href = "/login"; return; }
      const me = await meRes.json();
      setUser({ displayName: me.displayName, email: me.email, isActive: me.isActive });

      const pRes = await fetch("/api/plans");
      if (pRes.ok) {
        const d = await pRes.json();
        setPlans(d.plans);
        setActivePlanIds(d.activePlanIds);
      }
      setLoading(false);
    }
    load();
  }, []);

  const tiers = ["Regular Capital", "VIP Capital", "Shareholder Capital", "CEO Capital"];

  if (loading) return <div style={{ minHeight: "100vh", background: "var(--deep-black)", display: "flex", alignItems: "center", justifyContent: "center" }}><div style={{ color: "var(--text-muted)" }}>Loading...</div></div>;

  return (
    <DashboardLayout user={user || undefined}>
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        <div style={{ marginBottom: 28 }}>
          <h1 style={{ fontFamily: "Syne", fontSize: 26, fontWeight: 700, marginBottom: 6 }}>Investment Plans</h1>
          <p style={{ color: "var(--text-muted)", fontSize: 14 }}>Choose from 10 plans across 4 tiers. Multiple plans allowed simultaneously.</p>
        </div>

        {/* AI Chart */}
        <div className="vc-card" style={{ padding: 24, marginBottom: 28 }}>
          <h3 style={{ fontFamily: "Syne", fontWeight: 700, fontSize: 16, marginBottom: 16 }}>🤖 AI Trading Simulator</h3>
          <div style={{ position: "relative" }}>
            <TradingChart active={user?.isActive || false} />
            {!user?.isActive && (
              <div className="chart-locked-overlay">
                <div style={{ fontSize: 32, marginBottom: 10 }}>🔒</div>
                <div style={{ fontFamily: "Syne", fontWeight: 700, marginBottom: 8 }}>Locked Until Plan Active</div>
                <div style={{ color: "var(--text-muted)", fontSize: 13 }}>Purchase a plan to unlock live chart</div>
              </div>
            )}
          </div>
        </div>

        {/* Important notes */}
        <div className="vc-card" style={{ padding: 20, marginBottom: 28, borderColor: "rgba(0,212,170,0.3)", background: "rgba(0,212,170,0.04)" }}>
          <div style={{ fontWeight: 600, marginBottom: 10, color: "#00d4aa" }}>📌 Important Notes</div>
          <ul style={{ color: "var(--text-secondary)", fontSize: 13, lineHeight: 2, paddingLeft: 20 }}>
            <li>₦3,000 bonus is credited to your bonus balance upon plan activation</li>
            <li>You can purchase multiple plans simultaneously</li>
            <li>Each new plan requires a fresh deposit — bonus balance cannot be used as deposit</li>
            <li>Bonus can only be claimed 24 hours after plan activation (48-hour expiry)</li>
          </ul>
        </div>

        {/* Plans grid */}
        {tiers.map((tier) => {
          const tierPlans = plans.filter((p) => p.tier === tier);
          const color = TIER_COLORS[tier] || "#00d4aa";
          return (
            <div key={tier} style={{ marginBottom: 36 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
                <div style={{ width: 4, height: 24, background: color, borderRadius: 2 }} />
                <h2 style={{ fontFamily: "Syne", fontWeight: 700, fontSize: 20, color }}>{tier}</h2>
                <div style={{ color: "var(--text-muted)", fontSize: 13 }}>
                  Min Withdrawal: {formatNaira(tierPlans[0]?.minWithdrawal || "0")} · Referral Bonus: {formatNaira(tierPlans[0]?.referralBonus || "0")}
                </div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px,1fr))", gap: 20 }}>
                {tierPlans.map((plan) => {
                  const isActive = activePlanIds.includes(plan.id);
                  return (
                    <div key={plan.id} className="vc-card" style={{
                      padding: 24, position: "relative",
                      border: isActive ? `1px solid ${color}` : "1px solid var(--border-color)",
                      boxShadow: isActive ? `0 0 20px ${color}22` : "none",
                    }}>
                      {isActive && (
                        <div style={{
                          position: "absolute", top: -10, right: 16,
                          background: color, color: "#020d0f", fontSize: 10, fontWeight: 700,
                          padding: "3px 12px", borderRadius: 100,
                        }}>✓ CURRENTLY ACTIVE</div>
                      )}
                      <div style={{ fontFamily: "Syne", fontWeight: 700, fontSize: 18, color, marginBottom: 4 }}>{plan.name}</div>
                      <div style={{ color: "var(--text-muted)", fontSize: 12, marginBottom: 20 }}>{tier}</div>

                      <table style={{ width: "100%", borderCollapse: "collapse" }}>
                        <tbody>
                          {[
                            { label: "Deposit", value: formatNaira(plan.depositAmount) },
                            { label: "Bonus", value: formatNaira(plan.bonusAmount) },
                            { label: "Activated Capital", value: formatNaira(plan.activatedAmount) },
                            { label: "Daily Earning", value: formatNaira(plan.dailyEarning), highlight: true },
                            { label: "Weekly Earning", value: formatNaira(plan.weeklyEarning) },
                            { label: "Min Withdrawal", value: formatNaira(plan.minWithdrawal) },
                            { label: "Referral Bonus", value: formatNaira(plan.referralBonus) },
                          ].map((row) => (
                            <tr key={row.label}>
                              <td style={{ color: "var(--text-muted)", fontSize: 13, padding: "6px 0", borderBottom: "1px solid rgba(0,212,170,0.05)" }}>{row.label}</td>
                              <td style={{ textAlign: "right", fontWeight: 600, fontSize: 14, color: row.highlight ? color : "var(--text-primary)", padding: "6px 0", borderBottom: "1px solid rgba(0,212,170,0.05)" }}>{row.value}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>

                      <Link href={`/deposit?planId=${plan.id}`} style={{ display: "block", marginTop: 20, textDecoration: "none" }}>
                        <button className="btn-primary" style={{ width: "100%", background: `linear-gradient(135deg,${color},${color}99)` }}>
                          {isActive ? "Add Another →" : "Deposit & Activate →"}
                        </button>
                      </Link>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </DashboardLayout>
  );
}

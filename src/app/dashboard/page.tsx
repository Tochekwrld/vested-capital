"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import DashboardLayout from "@/components/DashboardLayout";
import Link from "next/link";
import { formatNaira } from "@/lib/plans";
import TradingChart from "@/components/TradingChart";

interface DashData {
  user: {
    mainBalance: string; bonusBalance: string; depositBalance: string; referralBalance: string;
    isActive: boolean; firstPlan: string; displayName: string; referralCode: string;
  };
  activePlans: Array<{
    id: string; planName: string; tier: string; dailyEarning: string; weeklyEarning: string;
    totalEarned: string; daysActive: number; activatedAt: string; minWithdrawal: string;
  }>;
  recentTransactions: Array<{
    id: string; type: string; amount: string; status: string; description: string; createdAt: string; reference: string;
  }>;
  referralStats: { total: number; paid: number; pending: number; totalEarnings: string };
}

const TX_ICONS: Record<string, string> = {
  deposit: "💳", withdrawal: "💸", earning: "📈", referral_bonus: "👥", bonus: "🎁",
};

const STATUS_CLASS: Record<string, string> = {
  completed: "badge-success", pending: "badge-pending", rejected: "badge-danger",
};

export default function DashboardPage() {
  const router = useRouter();
  const [data, setData] = useState<DashData | null>(null);
  const [user, setUser] = useState<{ displayName: string; email: string; isActive: boolean } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const meRes = await fetch("/api/auth/me");
      if (!meRes.ok) { window.location.href = "/login"; return; }
      const me = await meRes.json();
      setUser({ displayName: me.displayName, email: me.email, isActive: me.isActive });

      const dashRes = await fetch("/api/dashboard");
      if (dashRes.ok) setData(await dashRes.json());
      setLoading(false);
    }
    load();
  }, []);

  if (loading) return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--deep-black)" }}>
      <div style={{ textAlign: "center" }}>
        <div style={{ width: 40, height: 40, border: "3px solid rgba(0,212,170,0.2)", borderTopColor: "#00d4aa", borderRadius: "50%", animation: "spin 1s linear infinite", margin: "0 auto 16px" }} />
        <p style={{ color: "var(--text-muted)" }}>Loading dashboard...</p>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );

  const d = data;

  return (
    <DashboardLayout user={user || undefined}>
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>
        {/* Welcome */}
        <div style={{ marginBottom: 24 }}>
          <h1 style={{ fontFamily: "Syne", fontSize: 24, fontWeight: 700, marginBottom: 4 }}>
            Welcome back, {d?.user.displayName} 👋
          </h1>
          <p style={{ color: "var(--text-muted)", fontSize: 14 }}>
            {d?.user.isActive ? "Your AI is actively trading — earning for you daily." : "Activate a plan to start earning daily AI returns."}
          </p>
        </div>

        {/* Balance cards */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px,1fr))", gap: 16, marginBottom: 28 }}>
          {[
            { label: "Main Balance", value: d?.user.mainBalance || "0", icon: "💰", color: "#00ff88" },
            { label: "Bonus Balance", value: d?.user.bonusBalance || "0", icon: "🎁", color: "#00d4aa" },
            { label: "Deposit Balance", value: d?.user.depositBalance || "0", icon: "💳", color: "#0094ff" },
            { label: "Referral Balance", value: d?.user.referralBalance || "0", icon: "👥", color: "#9b59b6" },
          ].map((card) => (
            <div key={card.label} className="vc-card" style={{ padding: 20 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                <div style={{ color: "var(--text-muted)", fontSize: 13 }}>{card.label}</div>
                <div style={{ fontSize: 22 }}>{card.icon}</div>
              </div>
              <div style={{ fontFamily: "Syne", fontWeight: 700, fontSize: 22, color: card.color }}>
                {formatNaira(card.value)}
              </div>
            </div>
          ))}
        </div>

        {/* Plan status badge */}
        {d?.user.isActive && d.activePlans.length > 0 ? (
          <div style={{ marginBottom: 20 }}>
            <span className="badge badge-success" style={{ fontSize: 13, padding: "6px 16px" }}>
              ● Active Plan: {d.activePlans[0]?.planName}
            </span>
          </div>
        ) : (
          <div style={{ marginBottom: 20 }}>
            <span className="badge badge-pending" style={{ fontSize: 13, padding: "6px 16px" }}>⏸ No Active Plan</span>
          </div>
        )}

        {/* AI Trading Chart */}
        <div className="vc-card" style={{ padding: 24, marginBottom: 24 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <h3 style={{ fontFamily: "Syne", fontWeight: 700, fontSize: 18 }}>🤖 AI Trading Simulator</h3>
            {d?.user.isActive ? (
              <span className="badge badge-success">● Live</span>
            ) : (
              <span className="badge badge-pending">⏸ Inactive</span>
            )}
          </div>
          <div className="chart-locked" style={{ position: "relative" }}>
            <TradingChart active={d?.user.isActive || false} />
            {!d?.user.isActive && (
              <div className="chart-locked-overlay">
                <div style={{ fontSize: 36, marginBottom: 12 }}>🔒</div>
                <div style={{ fontFamily: "Syne", fontWeight: 700, fontSize: 16, marginBottom: 8 }}>Chart Locked</div>
                <div style={{ color: "var(--text-muted)", fontSize: 13, marginBottom: 20, textAlign: "center", maxWidth: 260 }}>
                  Purchase and activate an investment plan to unlock the AI trading chart
                </div>
                <Link href="/plans">
                  <button className="btn-primary" style={{ padding: "10px 24px" }}>View Plans</button>
                </Link>
              </div>
            )}
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 24 }} className="two-col">
          {/* Active Plans */}
          <div className="vc-card" style={{ padding: 24 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <h3 style={{ fontFamily: "Syne", fontWeight: 700, fontSize: 16 }}>📊 Active Plans</h3>
              <Link href="/plans" style={{ color: "#00d4aa", fontSize: 13, textDecoration: "none" }}>View All →</Link>
            </div>
            {d?.activePlans && d.activePlans.length > 0 ? (
              d.activePlans.map((plan) => (
                <div key={plan.id} style={{ marginBottom: 16, padding: 16, background: "rgba(0,212,170,0.05)", borderRadius: 10, border: "1px solid rgba(0,212,170,0.12)" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                    <span style={{ fontWeight: 600, fontSize: 14 }}>{plan.planName}</span>
                    <span className="badge badge-success" style={{ fontSize: 11 }}>Active</span>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                    <div><div style={{ color: "var(--text-muted)", fontSize: 11 }}>Daily</div><div style={{ color: "#00ff88", fontWeight: 600, fontSize: 14 }}>{formatNaira(plan.dailyEarning)}</div></div>
                    <div><div style={{ color: "var(--text-muted)", fontSize: 11 }}>Total Earned</div><div style={{ color: "#00d4aa", fontWeight: 600, fontSize: 14 }}>{formatNaira(plan.totalEarned)}</div></div>
                    <div><div style={{ color: "var(--text-muted)", fontSize: 11 }}>Days Active</div><div style={{ fontWeight: 600, fontSize: 14 }}>{plan.daysActive}</div></div>
                    <div><div style={{ color: "var(--text-muted)", fontSize: 11 }}>Min Withdrawal</div><div style={{ fontWeight: 600, fontSize: 14 }}>{formatNaira(plan.minWithdrawal)}</div></div>
                  </div>
                </div>
              ))
            ) : (
              <div style={{ textAlign: "center", padding: "32px 16px" }}>
                <div style={{ fontSize: 36, marginBottom: 12 }}>📊</div>
                <p style={{ color: "var(--text-muted)", fontSize: 14, marginBottom: 16 }}>No active plans yet</p>
                <Link href="/deposit"><button className="btn-primary" style={{ padding: "10px 20px", fontSize: 14 }}>Invest Now</button></Link>
              </div>
            )}
          </div>

          {/* Referral snapshot */}
          <div className="vc-card" style={{ padding: 24 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <h3 style={{ fontFamily: "Syne", fontWeight: 700, fontSize: 16 }}>👥 Referral Snapshot</h3>
              <Link href="/referral" style={{ color: "#00d4aa", fontSize: 13, textDecoration: "none" }}>Details →</Link>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
              {[
                { label: "Total Invites", value: d?.referralStats?.total || 0 },
                { label: "Verified", value: d?.referralStats?.paid || 0 },
                { label: "Pending", value: d?.referralStats?.pending || 0 },
                { label: "Earnings", value: formatNaira(d?.referralStats?.totalEarnings || "0") },
              ].map((s) => (
                <div key={s.label} style={{ background: "rgba(0,212,170,0.05)", padding: 12, borderRadius: 8 }}>
                  <div style={{ color: "var(--text-muted)", fontSize: 11, marginBottom: 4 }}>{s.label}</div>
                  <div style={{ fontFamily: "Syne", fontWeight: 700, fontSize: 18, color: "#00d4aa" }}>{s.value}</div>
                </div>
              ))}
            </div>
            <div style={{ background: "rgba(0,212,170,0.06)", borderRadius: 10, padding: "10px 14px" }}>
              <div style={{ color: "var(--text-muted)", fontSize: 11, marginBottom: 4 }}>Your Referral Code</div>
              <div style={{ fontFamily: "Syne", fontWeight: 700, color: "#00d4aa", letterSpacing: 2 }}>{d?.user.referralCode}</div>
            </div>
          </div>
        </div>

        {/* Quick actions */}
        <div className="vc-card" style={{ padding: 24, marginBottom: 24 }}>
          <h3 style={{ fontFamily: "Syne", fontWeight: 700, fontSize: 16, marginBottom: 16 }}>⚡ Quick Actions</h3>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            {[
              { href: "/deposit", label: "💳 Deposit", color: "#00d4aa" },
              { href: "/withdrawal", label: "💸 Withdraw", color: "#0094ff" },
              { href: "/plans", label: "📊 Invest", color: "#00ff88" },
              { href: "/referral", label: "👥 Refer & Earn", color: "#9b59b6" },
              { href: "/bonus", label: "🎁 Claim Bonus", color: "#f39c12" },
              { href: "/transactions", label: "📋 History", color: "#00d4aa" },
            ].map((a) => (
              <Link key={a.href} href={a.href} style={{ textDecoration: "none" }}>
                <button style={{
                  padding: "10px 18px", borderRadius: 10, border: `1px solid ${a.color}33`,
                  background: `${a.color}11`, color: a.color, cursor: "pointer", fontSize: 14, fontWeight: 600,
                  transition: "all 0.2s", whiteSpace: "nowrap",
                }}
                  onMouseOver={(e) => { (e.currentTarget as HTMLButtonElement).style.background = `${a.color}22`; }}
                  onMouseOut={(e) => { (e.currentTarget as HTMLButtonElement).style.background = `${a.color}11`; }}
                >
                  {a.label}
                </button>
              </Link>
            ))}
          </div>
        </div>

        {/* Recent transactions */}
        <div className="vc-card" style={{ padding: 24 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <h3 style={{ fontFamily: "Syne", fontWeight: 700, fontSize: 16 }}>📋 Recent Transactions</h3>
            <Link href="/transactions" style={{ color: "#00d4aa", fontSize: 13, textDecoration: "none" }}>View All →</Link>
          </div>
          {d?.recentTransactions && d.recentTransactions.length > 0 ? (
            <div style={{ overflowX: "auto" }}>
              <table className="vc-table">
                <thead>
                  <tr><th>Type</th><th>Amount</th><th>Description</th><th>Status</th><th>Date</th></tr>
                </thead>
                <tbody>
                  {d.recentTransactions.map((tx) => (
                    <tr key={tx.id}>
                      <td><span style={{ marginRight: 6 }}>{TX_ICONS[tx.type] || "💼"}</span>{tx.type.replace("_", " ")}</td>
                      <td style={{ fontWeight: 600, color: tx.type === "withdrawal" ? "#ff4757" : "#00ff88" }}>
                        {tx.type === "withdrawal" ? "-" : "+"}{formatNaira(tx.amount)}
                      </td>
                      <td style={{ color: "var(--text-muted)", fontSize: 13 }}>{tx.description}</td>
                      <td><span className={`badge ${STATUS_CLASS[tx.status] || "badge-info"}`}>{tx.status}</span></td>
                      <td style={{ color: "var(--text-muted)", fontSize: 12 }}>{new Date(tx.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div style={{ textAlign: "center", padding: "32px 16px", color: "var(--text-muted)" }}>
              No transactions yet. Make your first deposit to get started!
            </div>
          )}
        </div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .two-col { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </DashboardLayout>
  );
}

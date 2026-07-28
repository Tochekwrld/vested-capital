"use client";
import { useState, useEffect } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { formatNaira } from "@/lib/plans";

interface ReferralData {
  referralCode: string; referralBalance: string; firstPlan: string;
  stats: { total: number; verified: number; pending: number; totalEarnings: string; };
  referrals: Array<{ id: string; displayName: string; status: string; bonusAmount: string; createdAt: string; isActive: boolean; }>;
}

export default function ReferralPage() {
  const [user, setUser] = useState<{ displayName: string; email: string; isActive: boolean } | null>(null);
  const [data, setData] = useState<ReferralData | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    async function load() {
      const meRes = await fetch("/api/auth/me");
      if (!meRes.ok) { window.location.href = "/login"; return; }
      setUser(await meRes.json());

      const rRes = await fetch("/api/referral");
      if (rRes.ok) setData(await rRes.json());
    }
    load();
  }, []);

  const appUrl = typeof window !== "undefined" ? window.location.origin : "";
  const referralLink = data ? `${appUrl}/signup?ref=${data.referralCode}` : "";

  function copyLink() {
    navigator.clipboard.writeText(referralLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function shareWhatsApp() {
    const msg = `🚀 Join me on Vested Capital Investments and start earning daily AI returns!\n\nHere's my referral link: ${referralLink}\n\n✓ ₦3,000 bonus on signup\n✓ Daily AI trading returns\n✓ Earn from ₦2,000`;
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, "_blank");
  }

  function maskName(name: string) {
    if (!name) return "***";
    return name[0] + "*".repeat(Math.max(name.length - 2, 2)) + name[name.length - 1];
  }

  return (
    <DashboardLayout user={user || undefined}>
      <div style={{ maxWidth: 900, margin: "0 auto" }}>
        <div style={{ marginBottom: 28 }}>
          <h1 style={{ fontFamily: "Syne", fontSize: 26, fontWeight: 700, marginBottom: 6 }}>Refer & Earn</h1>
          <p style={{ color: "var(--text-muted)", fontSize: 14 }}>Invite friends and earn between ₦150 – ₦600 per verified referral</p>
        </div>

        {/* Referral Rate Card */}
        <div className="vc-card" style={{ padding: 24, marginBottom: 20, background: "linear-gradient(135deg, rgba(0,212,170,0.08), rgba(0,148,255,0.08))", borderColor: "rgba(0,212,170,0.3)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16 }}>
            <div>
              <div style={{ color: "var(--text-muted)", fontSize: 13, marginBottom: 4 }}>Your Referral Bonus Rate</div>
              <div style={{ fontFamily: "Syne", fontWeight: 800, fontSize: 32, color: "#00d4aa" }}>
                {!data?.firstPlan ? "₦150" :
                  data.firstPlan === "CEO Capital" ? "₦600" :
                  data.firstPlan === "Shareholder Capital" ? "₦400" :
                  data.firstPlan === "VIP Capital" ? "₦250" : "₦150"} per referral
              </div>
              <div style={{ color: "var(--text-muted)", fontSize: 13, marginTop: 4 }}>
                Based on: {data?.firstPlan || "Regular Capital (default)"} · Rate based on referred user's plan
              </div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ color: "var(--text-muted)", fontSize: 13 }}>Total Referral Earnings</div>
              <div style={{ fontFamily: "Syne", fontWeight: 700, fontSize: 24, color: "#00ff88" }}>{formatNaira(data?.referralBalance || "0")}</div>
            </div>
          </div>
        </div>

        {/* Referral Link */}
        <div className="vc-card" style={{ padding: 24, marginBottom: 20 }}>
          <h3 style={{ fontFamily: "Syne", fontWeight: 700, fontSize: 16, marginBottom: 16 }}>🔗 Your Referral Link</h3>
          <div style={{ display: "flex", gap: 8, marginBottom: 12, flexWrap: "wrap" }}>
            <div style={{ flex: 1, background: "rgba(0,212,170,0.06)", border: "1px solid rgba(0,212,170,0.2)", borderRadius: 10, padding: "10px 14px", fontSize: 13, color: "#00d4aa", fontFamily: "monospace", wordBreak: "break-all", minWidth: 200 }}>
              {referralLink}
            </div>
            <button className="btn-primary" onClick={copyLink} style={{ padding: "10px 20px", fontSize: 14 }}>
              {copied ? "✓ Copied!" : "Copy"}
            </button>
          </div>
          <button onClick={shareWhatsApp} style={{
            width: "100%", padding: "12px 20px", borderRadius: 10, border: "none",
            background: "#25d366", color: "#fff", fontWeight: 700, fontSize: 15, cursor: "pointer",
            display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
          }}>
            📱 Share on WhatsApp
          </button>
        </div>

        {/* Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px,1fr))", gap: 16, marginBottom: 24 }}>
          {[
            { label: "Total Invites", value: data?.stats.total || 0, icon: "👥" },
            { label: "Verified Users", value: data?.stats.verified || 0, icon: "✅" },
            { label: "Unverified", value: data?.stats.pending || 0, icon: "⏳" },
            { label: "Total Earnings", value: formatNaira(data?.stats.totalEarnings || "0"), icon: "💰" },
          ].map((s) => (
            <div key={s.label} className="vc-card" style={{ padding: 20, textAlign: "center" }}>
              <div style={{ fontSize: 24, marginBottom: 8 }}>{s.icon}</div>
              <div style={{ fontFamily: "Syne", fontWeight: 700, fontSize: 20, color: "#00d4aa" }}>{s.value}</div>
              <div style={{ color: "var(--text-muted)", fontSize: 12, marginTop: 4 }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Referral Table */}
        {data?.referrals && data.referrals.length > 0 ? (
          <div className="vc-card" style={{ padding: 24 }}>
            <h3 style={{ fontFamily: "Syne", fontWeight: 700, fontSize: 16, marginBottom: 16 }}>📋 Your Referrals</h3>
            <div style={{ overflowX: "auto" }}>
              <table className="vc-table">
                <thead><tr><th>Display Name</th><th>Date Joined</th><th>Status</th><th>Bonus Earned</th></tr></thead>
                <tbody>
                  {data.referrals.map((r) => (
                    <tr key={r.id}>
                      <td style={{ fontWeight: 500 }}>{maskName(r.displayName)}</td>
                      <td style={{ fontSize: 12, color: "var(--text-muted)" }}>{new Date(r.createdAt).toLocaleDateString()}</td>
                      <td>
                        <span className={`badge ${r.isActive ? "badge-success" : "badge-pending"}`}>
                          {r.isActive ? "Verified" : "Pending"}
                        </span>
                      </td>
                      <td style={{ fontWeight: 600, color: "#00ff88" }}>{formatNaira(r.bonusAmount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="vc-card" style={{ padding: 40, textAlign: "center" }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>👥</div>
            <h3 style={{ fontFamily: "Syne", fontWeight: 700, fontSize: 18, marginBottom: 8 }}>No Referrals Yet</h3>
            <p style={{ color: "var(--text-muted)", fontSize: 14 }}>Share your referral link to start earning bonuses!</p>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import DashboardLayout from "@/components/DashboardLayout";
import { formatNaira } from "@/lib/plans";

interface BonusData {
  eligible: boolean; reason: string; hoursRemaining: number;
  bonusBalance: string;
  activeClaim: { id: string; amount: string; status: string; expiresAt: string; createdAt: string; } | null;
  history: Array<{ id: string; amount: string; status: string; expiresAt: string; createdAt: string; usedAt: string | null; }>;
}

export default function BonusPage() {
  const router = useRouter();
  const [user, setUser] = useState<{ displayName: string; email: string; isActive: boolean } | null>(null);
  const [data, setData] = useState<BonusData | null>(null);
  const [claiming, setClaiming] = useState(false);
  const [claimMsg, setClaimMsg] = useState("");
  const [error, setError] = useState("");

  async function load() {
    const meRes = await fetch("/api/auth/me");
    if (!meRes.ok) { window.location.href = "/login"; return; }
    setUser(await meRes.json());
    const bRes = await fetch("/api/bonus");
    if (bRes.ok) setData(await bRes.json());
  }

  useEffect(() => { load(); }, [router]);

  async function handleClaim() {
    setClaiming(true);
    setError("");
    const res = await fetch("/api/bonus", { method: "POST" });
    const d = await res.json();
    if (!res.ok) { setError(d.error); setClaiming(false); return; }
    setClaimMsg("Bonus claimed! ₦3,000 added to your bonus balance.");
    await load();
    setClaiming(false);
  }

  function timeUntil(dateStr: string) {
    const diff = new Date(dateStr).getTime() - Date.now();
    if (diff <= 0) return "Expired";
    const h = Math.floor(diff / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    return `${h}h ${m}m remaining`;
  }

  const STEPS = [
    { num: 1, title: "Create Your Account", desc: "Sign up and receive your ₦3,000 welcome bonus automatically." },
    { num: 2, title: "Purchase a Plan", desc: "Deposit to activate any investment plan of your choice." },
    { num: 3, title: "Wait 24 Hours", desc: "After plan activation, wait 24 hours for your bonus to become claimable." },
    { num: 4, title: "Claim Your Bonus", desc: "Click the Claim Bonus button. The ₦3,000 is added to your bonus balance." },
    { num: 5, title: "Use Within 48 Hours", desc: "Claimed bonus expires after 48 hours. Use it to fund another plan!" },
  ];

  return (
    <DashboardLayout user={user || undefined}>
      <div style={{ maxWidth: 800, margin: "0 auto" }}>
        <div style={{ marginBottom: 28 }}>
          <h1 style={{ fontFamily: "Syne", fontSize: 26, fontWeight: 700, marginBottom: 6 }}>Bonus Center</h1>
          <p style={{ color: "var(--text-muted)", fontSize: 14 }}>Claim your ₦3,000 bonus after every plan activation</p>
        </div>

        {/* Status card */}
        <div className="vc-card" style={{ padding: 28, marginBottom: 24, textAlign: "center", borderColor: data?.eligible ? "rgba(0,255,136,0.3)" : "rgba(255,193,7,0.3)" }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>
            {data?.eligible ? "🎁" : data?.reason === "no_plan" ? "📊" : "⏰"}
          </div>

          {data?.reason === "no_plan" && (
            <>
              <h3 style={{ fontFamily: "Syne", fontWeight: 700, fontSize: 20, color: "#ffc107", marginBottom: 8 }}>No Active Plan</h3>
              <p style={{ color: "var(--text-secondary)", fontSize: 14, marginBottom: 20 }}>Purchase an investment plan to become eligible for the bonus claim.</p>
              <button className="btn-primary" onClick={() => router.push("/plans")} style={{ padding: "12px 28px" }}>View Plans</button>
            </>
          )}

          {data?.reason === "waiting" && (
            <>
              <h3 style={{ fontFamily: "Syne", fontWeight: 700, fontSize: 20, color: "#ffc107", marginBottom: 8 }}>Waiting Period</h3>
              <p style={{ color: "var(--text-secondary)", fontSize: 14, marginBottom: 8 }}>Your bonus will be claimable in:</p>
              <div style={{ fontFamily: "Syne", fontWeight: 800, fontSize: 36, color: "#ffc107" }}>{data.hoursRemaining}h remaining</div>
              <p style={{ color: "var(--text-muted)", fontSize: 13, marginTop: 8 }}>24 hours must pass after plan activation</p>
            </>
          )}

          {data?.eligible && (
            <>
              <h3 style={{ fontFamily: "Syne", fontWeight: 700, fontSize: 20, color: "#00ff88", marginBottom: 8 }}>🎉 Bonus Available!</h3>
              <p style={{ color: "var(--text-secondary)", fontSize: 14, marginBottom: 12 }}>Your ₦3,000 bonus is ready to claim. It expires 48 hours after claiming.</p>
              {claimMsg ? (
                <div style={{ color: "#00ff88", fontWeight: 600, marginBottom: 16 }}>{claimMsg}</div>
              ) : error ? (
                <div style={{ color: "#ff4757", marginBottom: 16, fontSize: 14 }}>{error}</div>
              ) : null}
              <button className="btn-primary" onClick={handleClaim} disabled={claiming} style={{ padding: "14px 36px", fontSize: 16 }}>
                {claiming ? "Claiming..." : "Claim ₦3,000 Bonus →"}
              </button>
            </>
          )}

          <div style={{ marginTop: 20, padding: "12px 20px", background: "rgba(0,212,170,0.06)", borderRadius: 10 }}>
            <div style={{ color: "var(--text-muted)", fontSize: 12 }}>Current Bonus Balance</div>
            <div style={{ fontFamily: "Syne", fontWeight: 700, fontSize: 24, color: "#00d4aa" }}>{formatNaira(data?.bonusBalance || "0")}</div>
          </div>
        </div>

        {/* Active Claim Expiry */}
        {data?.activeClaim && (
          <div className="vc-card" style={{ padding: 20, marginBottom: 20, borderColor: "rgba(0,148,255,0.3)", background: "rgba(0,148,255,0.05)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ fontWeight: 600, color: "#0094ff" }}>⏱ Active Bonus Timer</div>
                <div style={{ color: "var(--text-muted)", fontSize: 13, marginTop: 4 }}>Claimed {new Date(data.activeClaim.createdAt).toLocaleDateString()}</div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontFamily: "Syne", fontWeight: 700, color: "#0094ff", fontSize: 16 }}>{timeUntil(data.activeClaim.expiresAt)}</div>
                <div style={{ color: "var(--text-muted)", fontSize: 12 }}>before expiry</div>
              </div>
            </div>
          </div>
        )}

        {/* Step guide */}
        <div className="vc-card" style={{ padding: 24, marginBottom: 24 }}>
          <h3 style={{ fontFamily: "Syne", fontWeight: 700, fontSize: 16, marginBottom: 20 }}>📋 How the Bonus Works</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {STEPS.map((step) => (
              <div key={step.num} style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
                <div style={{
                  width: 32, height: 32, borderRadius: "50%", flexShrink: 0,
                  background: "linear-gradient(135deg,#00d4aa,#0094ff)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontFamily: "Syne", fontWeight: 700, fontSize: 14, color: "#020d0f",
                }}>{step.num}</div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 2 }}>{step.title}</div>
                  <div style={{ color: "var(--text-muted)", fontSize: 13 }}>{step.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* History */}
        {data?.history && data.history.length > 0 && (
          <div className="vc-card" style={{ padding: 24 }}>
            <h3 style={{ fontFamily: "Syne", fontWeight: 700, fontSize: 16, marginBottom: 16 }}>📋 Bonus History</h3>
            <table className="vc-table">
              <thead><tr><th>Date Claimed</th><th>Amount</th><th>Status</th><th>Expires</th></tr></thead>
              <tbody>
                {data.history.map((b) => (
                  <tr key={b.id}>
                    <td style={{ fontSize: 12, color: "var(--text-muted)" }}>{new Date(b.createdAt).toLocaleDateString()}</td>
                    <td style={{ fontWeight: 600, color: "#00d4aa" }}>{formatNaira(b.amount)}</td>
                    <td>
                      <span className={`badge ${b.status === "active" ? "badge-success" : b.status === "expired" ? "badge-danger" : "badge-info"}`}>
                        {b.status}
                      </span>
                    </td>
                    <td style={{ fontSize: 12, color: "var(--text-muted)" }}>{new Date(b.expiresAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

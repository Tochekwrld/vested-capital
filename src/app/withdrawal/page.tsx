"use client";
import { useState, useEffect } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { formatNaira } from "@/lib/plans";

interface ActivePlan { userPlanId: string; totalEarned: string; planName: string; tier: string; minWithdrawal: string; }
interface Withdrawal { id: string; amount: string; accountName: string; bankName: string; status: string; createdAt: string; adminNote: string; }

export default function WithdrawalPage() {
  const [user, setUser] = useState<{ displayName: string; email: string; isActive: boolean } | null>(null);
  const [activePlans, setActivePlans] = useState<ActivePlan[]>([]);
  const [history, setHistory] = useState<Withdrawal[]>([]);
  const [mainBalance, setMainBalance] = useState("0");
  const [form, setForm] = useState({ userPlanId: "", amount: "", accountName: "", bankName: "", accountNumber: "" });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    async function load() {
      const meRes = await fetch("/api/auth/me");
      if (!meRes.ok) { window.location.href = "/login"; return; }
      setUser(await meRes.json());

      const wRes = await fetch("/api/withdrawal");
      if (wRes.ok) {
        const d = await wRes.json();
        setActivePlans(d.activePlans);
        setHistory(d.history);
        setMainBalance(d.mainBalance);
      }
      setLoading(false);
    }
    load();
  }, []);

  const selectedPlan = activePlans.find((p) => p.userPlanId === form.userPlanId);
  const minW = selectedPlan ? parseFloat(selectedPlan.minWithdrawal) : 0;
  const earned = selectedPlan ? parseFloat(selectedPlan.totalEarned) : 0;
  const eligible = earned >= minW && minW > 0;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    const res = await fetch("/api/withdrawal", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (!res.ok) { setError(data.error); setSubmitting(false); return; }
    setSuccess(true);
    setSubmitting(false);
  }

  if (loading) return <div style={{ minHeight: "100vh", background: "var(--deep-black)", display: "flex", alignItems: "center", justifyContent: "center" }}><div style={{ color: "var(--text-muted)" }}>Loading...</div></div>;

  const hasEligiblePlan = activePlans.some((p) => parseFloat(p.totalEarned) >= parseFloat(p.minWithdrawal));

  return (
    <DashboardLayout user={user || undefined}>
      <div style={{ maxWidth: 680, margin: "0 auto" }}>
        <div style={{ marginBottom: 28 }}>
          <h1 style={{ fontFamily: "Syne", fontSize: 26, fontWeight: 700, marginBottom: 6 }}>Withdrawal</h1>
          <p style={{ color: "var(--text-muted)", fontSize: 14 }}>Withdrawals processed within 24-48 hours of approval</p>
        </div>

        {!hasEligiblePlan && (
          <div className="vc-card" style={{ padding: 24, marginBottom: 24, borderColor: "rgba(255,193,7,0.3)", background: "rgba(255,193,7,0.04)" }}>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: 40, marginBottom: 12 }}>🔒</div>
              <h3 style={{ fontFamily: "Syne", fontWeight: 700, fontSize: 18, color: "#ffc107", marginBottom: 8 }}>Withdrawal Unavailable</h3>
              <p style={{ color: "var(--text-secondary)", fontSize: 14, lineHeight: 1.7 }}>
                Your active plan(s) must reach their minimum withdrawal threshold before you can withdraw. Keep earning daily returns!
              </p>
              {activePlans.length > 0 && (
                <div style={{ marginTop: 16 }}>
                  {activePlans.map((p) => (
                    <div key={p.userPlanId} style={{ margin: "8px 0", padding: "10px 16px", background: "rgba(255,193,7,0.08)", borderRadius: 10, display: "flex", justifyContent: "space-between" }}>
                      <span style={{ fontSize: 13 }}>{p.planName}</span>
                      <span style={{ fontSize: 13, color: "#ffc107", fontWeight: 600 }}>
                        {formatNaira(p.totalEarned)} / {formatNaira(p.minWithdrawal)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {success ? (
          <div className="vc-card" style={{ padding: 40, textAlign: "center", marginBottom: 24 }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>✅</div>
            <h2 style={{ fontFamily: "Syne", fontWeight: 700, fontSize: 20, color: "#00ff88", marginBottom: 12 }}>Withdrawal Submitted!</h2>
            <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>Your withdrawal request is being processed. You'll receive your funds within 24-48 hours of admin approval.</p>
          </div>
        ) : hasEligiblePlan ? (
          <div className="vc-card" style={{ padding: 24, marginBottom: 24 }}>
            <h3 style={{ fontFamily: "Syne", fontWeight: 700, fontSize: 16, marginBottom: 16 }}>💸 Request Withdrawal</h3>

            {error && (
              <div style={{ marginBottom: 16, padding: "12px 16px", background: "rgba(255,71,87,0.1)", border: "1px solid rgba(255,71,87,0.3)", borderRadius: 10, color: "#ff4757", fontSize: 14 }}>{error}</div>
            )}

            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div>
                <label style={{ display: "block", color: "var(--text-secondary)", fontSize: 13, marginBottom: 6, fontWeight: 500 }}>Select Plan *</label>
                <select className="vc-input" value={form.userPlanId} onChange={(e) => setForm({ ...form, userPlanId: e.target.value })} required>
                  <option value="">— Select eligible plan —</option>
                  {activePlans.filter((p) => parseFloat(p.totalEarned) >= parseFloat(p.minWithdrawal)).map((p) => (
                    <option key={p.userPlanId} value={p.userPlanId}>
                      {p.planName} – Earned: {formatNaira(p.totalEarned)}
                    </option>
                  ))}
                </select>
                {selectedPlan && (
                  <div style={{ color: "var(--text-muted)", fontSize: 12, marginTop: 4 }}>
                    Available: {formatNaira(selectedPlan.totalEarned)} | Min: {formatNaira(selectedPlan.minWithdrawal)}
                  </div>
                )}
              </div>

              <div>
                <label style={{ display: "block", color: "var(--text-secondary)", fontSize: 13, marginBottom: 6, fontWeight: 500 }}>Withdrawal Amount (₦) *</label>
                <input className="vc-input" type="number" placeholder="Enter amount" required value={form.amount}
                  max={selectedPlan?.totalEarned} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
              </div>

              <div style={{ borderTop: "1px solid var(--border-color)", paddingTop: 16 }}>
                <div style={{ fontFamily: "Syne", fontWeight: 600, marginBottom: 12, color: "#00d4aa" }}>🏦 Bank Details</div>
                {[
                  { key: "accountName", label: "Account Name", placeholder: "Full name as on bank" },
                  { key: "bankName", label: "Bank Name", placeholder: "e.g. GTBank, Access, UBA" },
                  { key: "accountNumber", label: "Account Number", placeholder: "10-digit account number" },
                ].map((f) => (
                  <div key={f.key} style={{ marginBottom: 12 }}>
                    <label style={{ display: "block", color: "var(--text-secondary)", fontSize: 13, marginBottom: 6, fontWeight: 500 }}>{f.label} *</label>
                    <input className="vc-input" placeholder={f.placeholder} required value={(form as Record<string, string>)[f.key]}
                      onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} />
                  </div>
                ))}
              </div>

              <div style={{ padding: "12px 16px", background: "rgba(0,212,170,0.06)", borderRadius: 10, fontSize: 13, color: "var(--text-secondary)" }}>
                ℹ️ Withdrawals are processed within 24-48 hours of approval by the admin team.
              </div>

              <button type="submit" className="btn-primary" disabled={submitting} style={{ padding: 14, fontSize: 16 }}>
                {submitting ? "Submitting..." : "Request Withdrawal →"}
              </button>
            </form>
          </div>
        ) : null}

        {/* History */}
        {history.length > 0 && (
          <div className="vc-card" style={{ padding: 24 }}>
            <h3 style={{ fontFamily: "Syne", fontWeight: 700, fontSize: 16, marginBottom: 16 }}>📋 Withdrawal History</h3>
            <div style={{ overflowX: "auto" }}>
              <table className="vc-table">
                <thead><tr><th>Date</th><th>Amount</th><th>Bank</th><th>Status</th><th>Note</th></tr></thead>
                <tbody>
                  {history.map((w) => (
                    <tr key={w.id}>
                      <td style={{ fontSize: 12, color: "var(--text-muted)" }}>{new Date(w.createdAt).toLocaleDateString()}</td>
                      <td style={{ fontWeight: 600, color: "#ff4757" }}>{formatNaira(w.amount)}</td>
                      <td style={{ fontSize: 13 }}>{w.bankName} · {w.accountName}</td>
                      <td>
                        <span className={`badge ${w.status === "approved" ? "badge-success" : w.status === "rejected" ? "badge-danger" : "badge-pending"}`}>
                          {w.status}
                        </span>
                      </td>
                      <td style={{ fontSize: 12, color: "var(--text-muted)" }}>{w.adminNote || "-"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

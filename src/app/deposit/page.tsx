"use client";
import { useState, useEffect, useRef, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import DashboardLayout from "@/components/DashboardLayout";
import { formatNaira } from "@/lib/plans";

interface Plan { id: number; name: string; tier: string; depositAmount: string; }
interface BankDetails { accountName: string; bankName: string; accountNumber: string; }

function DepositForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselectedPlanId = searchParams.get("planId");

  const [user, setUser] = useState<{ displayName: string; email: string; isActive: boolean } | null>(null);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [bank, setBank] = useState<BankDetails | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);
  const [referenceCode, setReferenceCode] = useState("");
  const [timeLeft, setTimeLeft] = useState(300);
  const [showUpload, setShowUpload] = useState(false);
  const [screenshot, setScreenshot] = useState<File | null>(null);
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  function generateRef() {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let code = "VC";
    for (let i = 0; i < 8; i++) code += chars[Math.floor(Math.random() * chars.length)];
    return code;
  }

  useEffect(() => {
    async function load() {
      const meRes = await fetch("/api/auth/me");
      if (!meRes.ok) { window.location.href = "/login"; return; }
      setUser(await meRes.json());

      const pRes = await fetch("/api/plans");
      const pData = await pRes.json();
      setPlans(pData.plans);

      if (preselectedPlanId) {
        const plan = pData.plans.find((p: Plan) => p.id === parseInt(preselectedPlanId));
        if (plan) { setSelectedPlan(plan); setAmount(plan.depositAmount); }
      }

      const bRes = await fetch("/api/deposit");
      if (bRes.ok) setBank(await bRes.json());
    }
    load();
    setReferenceCode(generateRef());
  }, [preselectedPlanId, router]);

  useEffect(() => {
    if (timeLeft <= 0) { setReferenceCode(generateRef()); setTimeLeft(300); return; }
    timerRef.current = setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, [timeLeft]);

  const mins = Math.floor(timeLeft / 60).toString().padStart(2, "0");
  const secs = (timeLeft % 60).toString().padStart(2, "0");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedPlan) { setError("Please select a plan"); return; }
    if (!screenshot) { setError("Please upload a transfer screenshot"); return; }

    const expectedAmount = parseFloat(selectedPlan.depositAmount);
    const enteredAmount = parseFloat(amount);
    if (Math.abs(enteredAmount - expectedAmount) > 1) {
      setError(`Amount must match the plan deposit of ${formatNaira(selectedPlan.depositAmount)}`);
      return;
    }

    setLoading(true);
    setError("");

    const fd = new FormData();
    fd.append("planId", selectedPlan.id.toString());
    fd.append("amount", amount);
    fd.append("screenshot", screenshot);
    fd.append("referenceCode", referenceCode);

    const res = await fetch("/api/deposit", { method: "POST", body: fd });
    const data = await res.json();
    if (!res.ok) { setError(data.error); setLoading(false); return; }
    setSuccess(true);
    setLoading(false);
  }

  return (
    <DashboardLayout user={user || undefined}>
      <div style={{ maxWidth: 680, margin: "0 auto" }}>
        <div style={{ marginBottom: 28 }}>
          <h1 style={{ fontFamily: "Syne", fontSize: 26, fontWeight: 700, marginBottom: 6 }}>Make a Deposit</h1>
          <p style={{ color: "var(--text-muted)", fontSize: 14 }}>Transfer to the account below and submit your receipt for verification</p>
        </div>

        {success ? (
          <div className="vc-card" style={{ padding: 40, textAlign: "center" }}>
            <div style={{ fontSize: 56, marginBottom: 16 }}>✅</div>
            <h2 style={{ fontFamily: "Syne", fontWeight: 700, fontSize: 22, color: "#00ff88", marginBottom: 12 }}>Deposit Submitted!</h2>
            <p style={{ color: "var(--text-secondary)", fontSize: 15, lineHeight: 1.7, marginBottom: 24 }}>
              Deposit submitted successfully! Please allow <strong>24-48 hours</strong> for verification. You'll be notified once your plan is activated.
            </p>
            <button className="btn-primary" onClick={() => router.push("/dashboard")} style={{ padding: "12px 32px" }}>Go to Dashboard</button>
          </div>
        ) : (
          <>
            {/* Bank Details */}
            <div className="vc-card" style={{ padding: 24, marginBottom: 20, borderColor: "rgba(0,212,170,0.3)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                <h3 style={{ fontFamily: "Syne", fontWeight: 700, fontSize: 16 }}>🏦 Bank Transfer Details</h3>
                <div style={{
                  background: timeLeft < 60 ? "rgba(255,71,87,0.15)" : "rgba(0,212,170,0.12)",
                  border: `1px solid ${timeLeft < 60 ? "rgba(255,71,87,0.3)" : "rgba(0,212,170,0.3)"}`,
                  borderRadius: 8, padding: "6px 14px", textAlign: "center",
                }}>
                  <div style={{ color: "var(--text-muted)", fontSize: 10 }}>Reference expires in</div>
                  <div style={{ fontFamily: "Syne", fontWeight: 700, color: timeLeft < 60 ? "#ff4757" : "#00d4aa", fontSize: 20 }}>
                    {mins}:{secs}
                  </div>
                </div>
              </div>

              <div style={{ display: "grid", gap: 12 }}>
                {[
                  { label: "Account Name", value: bank?.accountName || "EMEKA ANSAH" },
                  { label: "Bank Name", value: bank?.bankName || "SMARTCASH PSB" },
                  { label: "Account Number", value: bank?.accountNumber || "9125462671" },
                  { label: "Reference Code", value: referenceCode, highlight: true },
                ].map((row) => (
                  <div key={row.label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 16px", background: "rgba(0,212,170,0.05)", borderRadius: 10 }}>
                    <span style={{ color: "var(--text-muted)", fontSize: 13 }}>{row.label}</span>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{ fontWeight: 700, color: row.highlight ? "#00d4aa" : "var(--text-primary)", letterSpacing: row.highlight ? 2 : 0 }}>
                        {row.value}
                      </span>
                      {row.highlight && (
                        <button onClick={() => navigator.clipboard.writeText(row.value)}
                          style={{ background: "rgba(0,212,170,0.15)", border: "none", borderRadius: 6, padding: "4px 10px", color: "#00d4aa", fontSize: 12, cursor: "pointer", fontWeight: 600 }}>
                          Copy
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {selectedPlan && (
                <div style={{ marginTop: 12, padding: "12px 16px", background: "rgba(0,148,255,0.08)", borderRadius: 10, border: "1px solid rgba(0,148,255,0.2)" }}>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span style={{ color: "var(--text-muted)", fontSize: 13 }}>Amount to Transfer</span>
                    <span style={{ fontFamily: "Syne", fontWeight: 700, fontSize: 18, color: "#0094ff" }}>{formatNaira(selectedPlan.depositAmount)}</span>
                  </div>
                </div>
              )}
            </div>

            {/* Important Notice */}
            <div className="vc-card" style={{ padding: 20, marginBottom: 20, borderColor: "rgba(255,193,7,0.3)", background: "rgba(255,193,7,0.04)" }}>
              <div style={{ fontWeight: 600, marginBottom: 10, color: "#ffc107" }}>⚠️ Important Notice</div>
              <ul style={{ color: "var(--text-secondary)", fontSize: 13, lineHeight: 2, paddingLeft: 16 }}>
                <li>Transfer the <strong>exact amount</strong> for your selected plan</li>
                <li>Include the <strong>reference code</strong> in your transfer description/narration</li>
                <li>Upload a clear screenshot of your bank transfer receipt</li>
                <li>Verification takes <strong>24-48 hours</strong> — do not transfer again if pending</li>
              </ul>
            </div>

            <form onSubmit={handleSubmit}>
              {/* Plan selector */}
              <div className="vc-card" style={{ padding: 24, marginBottom: 20 }}>
                <h3 style={{ fontFamily: "Syne", fontWeight: 700, fontSize: 16, marginBottom: 16 }}>📊 Select Investment Plan</h3>
                <select
                  className="vc-input"
                  value={selectedPlan?.id || ""}
                  onChange={(e) => {
                    const plan = plans.find((p) => p.id === parseInt(e.target.value));
                    setSelectedPlan(plan || null);
                    if (plan) setAmount(plan.depositAmount);
                  }}
                  required
                  style={{ marginBottom: 0 }}
                >
                  <option value="">— Choose a plan —</option>
                  {plans.map((p) => (
                    <option key={p.id} value={p.id}>{p.name} – {formatNaira(p.depositAmount)}</option>
                  ))}
                </select>
              </div>

              {!showUpload ? (
                <button type="button" className="btn-primary" onClick={() => setShowUpload(true)} style={{ width: "100%", padding: 14, fontSize: 16, marginBottom: 16 }}>
                  I Have Made This Transfer →
                </button>
              ) : (
                <div className="vc-card" style={{ padding: 24, marginBottom: 20 }}>
                  <h3 style={{ fontFamily: "Syne", fontWeight: 700, fontSize: 16, marginBottom: 16 }}>📸 Upload Transfer Screenshot</h3>

                  {error && (
                    <div style={{ marginBottom: 16, padding: "12px 16px", background: "rgba(255,71,87,0.1)", border: "1px solid rgba(255,71,87,0.3)", borderRadius: 10, color: "#ff4757", fontSize: 14 }}>{error}</div>
                  )}

                  <div style={{ marginBottom: 16 }}>
                    <label style={{ display: "block", color: "var(--text-secondary)", fontSize: 13, marginBottom: 6, fontWeight: 500 }}>Transfer Screenshot *</label>
                    <label style={{
                      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
                      padding: "32px 16px", border: "2px dashed rgba(0,212,170,0.3)", borderRadius: 12,
                      cursor: "pointer", background: screenshot ? "rgba(0,212,170,0.06)" : "transparent",
                      transition: "all 0.2s",
                    }}>
                      <input type="file" accept="image/*" style={{ display: "none" }} onChange={(e) => setScreenshot(e.target.files?.[0] || null)} />
                      {screenshot ? (
                        <>
                          <div style={{ fontSize: 32, marginBottom: 8 }}>✅</div>
                          <div style={{ color: "#00ff88", fontWeight: 600, fontSize: 14 }}>{screenshot.name}</div>
                          <div style={{ color: "var(--text-muted)", fontSize: 12, marginTop: 4 }}>Click to change</div>
                        </>
                      ) : (
                        <>
                          <div style={{ fontSize: 32, marginBottom: 8 }}>📸</div>
                          <div style={{ color: "#00d4aa", fontWeight: 600, fontSize: 14 }}>Click to upload screenshot</div>
                          <div style={{ color: "var(--text-muted)", fontSize: 12, marginTop: 4 }}>JPG, PNG or WebP</div>
                        </>
                      )}
                    </label>
                  </div>

                  <div style={{ marginBottom: 16 }}>
                    <label style={{ display: "block", color: "var(--text-secondary)", fontSize: 13, marginBottom: 6, fontWeight: 500 }}>Amount Deposited (₦) *</label>
                    <input className="vc-input" type="number" placeholder={selectedPlan?.depositAmount || "Enter exact amount"} value={amount} onChange={(e) => setAmount(e.target.value)} required />
                    {selectedPlan && (
                      <div style={{ color: "var(--text-muted)", fontSize: 12, marginTop: 4 }}>Must match plan deposit: {formatNaira(selectedPlan.depositAmount)}</div>
                    )}
                  </div>

                  <div style={{ marginBottom: 16, padding: "12px 16px", background: "rgba(0,148,255,0.06)", borderRadius: 10 }}>
                    <a href="https://t.me/vestedcapital_bot" target="_blank" rel="noreferrer"
                      style={{ color: "#0094ff", textDecoration: "none", fontWeight: 600, fontSize: 14 }}>
                      📱 Message Admin on Telegram instead →
                    </a>
                    <div style={{ color: "var(--text-muted)", fontSize: 12, marginTop: 4 }}>Alternative verification method</div>
                  </div>

                  <button type="submit" className="btn-primary" disabled={loading} style={{ width: "100%", padding: 14, fontSize: 16 }}>
                    {loading ? "Submitting..." : "Submit Deposit →"}
                  </button>
                </div>
              )}
            </form>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}

export default function DepositPage() {
  return <Suspense><DepositForm /></Suspense>;
}

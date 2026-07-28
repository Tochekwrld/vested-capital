"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";

const LOGO = (
  <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: 36, height: 36 }}>
    <defs>
      <linearGradient id="lg1" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#00d4aa" /><stop offset="100%" stopColor="#0094ff" /></linearGradient>
      <linearGradient id="lg2" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#0094ff" /><stop offset="100%" stopColor="#00ff88" /></linearGradient>
    </defs>
    <path d="M10 52 Q18 20 44 10" stroke="url(#lg1)" strokeWidth="5" strokeLinecap="round" fill="none" opacity="0.4" />
    <path d="M10 44 Q20 18 46 14" stroke="url(#lg1)" strokeWidth="5" strokeLinecap="round" fill="none" opacity="0.6" />
    <path d="M10 36 Q22 16 48 18" stroke="url(#lg1)" strokeWidth="5" strokeLinecap="round" fill="none" opacity="0.8" />
    <path d="M10 28 Q24 14 50 22" stroke="url(#lg2)" strokeWidth="5" strokeLinecap="round" fill="none" opacity="0.9" />
    <path d="M10 20 Q26 12 52 26" stroke="url(#lg2)" strokeWidth="5" strokeLinecap="round" fill="none" />
    <circle cx="10" cy="36" r="4" fill="url(#lg1)" />
  </svg>
);

function SignupForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const ref = searchParams.get("ref") || "";

  const [form, setForm] = useState({
    fullName: "", displayName: "", email: "", phone: "", password: "", confirm: "", referredBy: ref
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [strength, setStrength] = useState(0);

  const calcStrength = (p: string) => {
    let s = 0;
    if (p.length >= 8) s++;
    if (/[A-Z]/.test(p)) s++;
    if (/[0-9]/.test(p)) s++;
    if (/[^A-Za-z0-9]/.test(p)) s++;
    setStrength(s);
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (form.password !== form.confirm) { setError("Passwords do not match"); return; }
    if (form.password.length < 8) { setError("Password must be at least 8 characters"); return; }

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error); return; }
      window.location.href = "/dashboard";
    } catch {
      setError("Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const strengthColors = ["", "#ff4757", "#ffc107", "#00d4aa", "#00ff88"];
  const strengthLabels = ["", "Weak", "Fair", "Good", "Strong"];

  return (
    <div style={{ background: "var(--deep-black)", minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "24px 16px" }}>
      <div style={{ width: "100%", maxWidth: 480 }}>
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <Link href="/" style={{ textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 10 }}>
            {LOGO}
            <span style={{ fontFamily: "Syne", fontWeight: 700, fontSize: 20, color: "#00d4aa" }}>VESTED CAPITAL</span>
          </Link>
          <h1 style={{ fontFamily: "Syne", fontSize: 28, fontWeight: 700, marginTop: 24, marginBottom: 8 }}>Create Your Account</h1>
          <p style={{ color: "var(--text-muted)", fontSize: 14 }}>Start earning daily with AI-powered trading</p>
        </div>

        <div className="vc-card" style={{ padding: 32 }}>
          {ref && (
            <div style={{ marginBottom: 20, padding: "10px 16px", background: "rgba(0,212,170,0.08)", border: "1px solid rgba(0,212,170,0.2)", borderRadius: 10 }}>
              <span style={{ color: "#00d4aa", fontSize: 13, fontWeight: 600 }}>✓ Referral code applied: {ref}</span>
            </div>
          )}

          {error && (
            <div style={{ marginBottom: 20, padding: "12px 16px", background: "rgba(255,71,87,0.1)", border: "1px solid rgba(255,71,87,0.3)", borderRadius: 10, color: "#ff4757", fontSize: 14 }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div>
              <label style={{ display: "block", color: "var(--text-secondary)", fontSize: 13, marginBottom: 6, fontWeight: 500 }}>Full Name *</label>
              <input className="vc-input" placeholder="John Doe" required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
            </div>

            <div>
              <label style={{ display: "block", color: "var(--text-secondary)", fontSize: 13, marginBottom: 6, fontWeight: 500 }}>Display Name * <span style={{ color: "var(--text-muted)", fontWeight: 400 }}>(unique username)</span></label>
              <input className="vc-input" placeholder="JohnInvestor" required value={form.displayName} onChange={(e) => setForm({ ...form, displayName: e.target.value.replace(/\s/g, "") })} />
            </div>

            <div>
              <label style={{ display: "block", color: "var(--text-secondary)", fontSize: 13, marginBottom: 6, fontWeight: 500 }}>Email Address *</label>
              <input className="vc-input" type="email" placeholder="john@email.com" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>

            <div>
              <label style={{ display: "block", color: "var(--text-secondary)", fontSize: 13, marginBottom: 6, fontWeight: 500 }}>Phone Number *</label>
              <input className="vc-input" type="tel" placeholder="08012345678" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>

            <div>
              <label style={{ display: "block", color: "var(--text-secondary)", fontSize: 13, marginBottom: 6, fontWeight: 500 }}>Referral Code <span style={{ color: "var(--text-muted)", fontWeight: 400 }}>(optional)</span></label>
              <input className="vc-input" placeholder="e.g. JOHN123" value={form.referredBy} onChange={(e) => setForm({ ...form, referredBy: e.target.value.toUpperCase() })} />
            </div>

            <div>
              <label style={{ display: "block", color: "var(--text-secondary)", fontSize: 13, marginBottom: 6, fontWeight: 500 }}>Password *</label>
              <input className="vc-input" type="password" placeholder="Min. 8 characters" required value={form.password}
                onChange={(e) => { setForm({ ...form, password: e.target.value }); calcStrength(e.target.value); }} />
              {form.password && (
                <div style={{ marginTop: 8 }}>
                  <div style={{ display: "flex", gap: 4 }}>
                    {[1, 2, 3, 4].map((i) => (
                      <div key={i} style={{ flex: 1, height: 3, borderRadius: 2, background: i <= strength ? strengthColors[strength] : "rgba(255,255,255,0.1)", transition: "background 0.2s" }} />
                    ))}
                  </div>
                  <div style={{ color: strengthColors[strength], fontSize: 12, marginTop: 4 }}>{strengthLabels[strength]}</div>
                </div>
              )}
            </div>

            <div>
              <label style={{ display: "block", color: "var(--text-secondary)", fontSize: 13, marginBottom: 6, fontWeight: 500 }}>Confirm Password *</label>
              <input className="vc-input" type="password" placeholder="Re-enter password" required value={form.confirm}
                onChange={(e) => setForm({ ...form, confirm: e.target.value })} />
            </div>

            <button type="submit" className="btn-primary" disabled={loading} style={{ marginTop: 8, padding: "14px", fontSize: 16 }}>
              {loading ? "Creating Account..." : "Create Account →"}
            </button>
          </form>

          <div style={{ textAlign: "center", marginTop: 20, color: "var(--text-muted)", fontSize: 14 }}>
            Already have an account?{" "}
            <Link href="/login" style={{ color: "#00d4aa", textDecoration: "none", fontWeight: 600 }}>Login here</Link>
          </div>
        </div>

        <div style={{ textAlign: "center", marginTop: 16, color: "var(--text-muted)", fontSize: 12 }}>
          ₦3,000 bonus credited instantly on signup
        </div>
      </div>
    </div>
  );
}

export default function SignupPage() {
  return (
    <Suspense>
      <SignupForm />
    </Suspense>
  );
}

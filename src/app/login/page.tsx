"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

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

export default function LoginPage() {
  const router = useRouter();
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPass, setShowPass] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error); return; }
      window.location.href = "/dashboard";
    } catch {
      setError("Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ background: "var(--deep-black)", minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "24px 16px" }}>
      <div style={{ width: "100%", maxWidth: 420 }}>
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <Link href="/" style={{ textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 10 }}>
            {LOGO}
            <span style={{ fontFamily: "Syne", fontWeight: 700, fontSize: 20, color: "#00d4aa" }}>VESTED CAPITAL</span>
          </Link>
          <h1 style={{ fontFamily: "Syne", fontSize: 28, fontWeight: 700, marginTop: 24, marginBottom: 8 }}>Welcome Back</h1>
          <p style={{ color: "var(--text-muted)", fontSize: 14 }}>Login to your investment account</p>
        </div>

        <div className="vc-card" style={{ padding: 32 }}>
          {error && (
            <div style={{ marginBottom: 20, padding: "12px 16px", background: "rgba(255,71,87,0.1)", border: "1px solid rgba(255,71,87,0.3)", borderRadius: 10, color: "#ff4757", fontSize: 14 }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div>
              <label style={{ display: "block", color: "var(--text-secondary)", fontSize: 13, marginBottom: 6, fontWeight: 500 }}>Email Address</label>
              <input className="vc-input" type="email" placeholder="your@email.com" required value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })} autoComplete="email" />
            </div>

            <div>
              <label style={{ display: "block", color: "var(--text-secondary)", fontSize: 13, marginBottom: 6, fontWeight: 500 }}>Password</label>
              <div style={{ position: "relative" }}>
                <input className="vc-input" type={showPass ? "text" : "password"} placeholder="Your password" required value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })} autoComplete="current-password"
                  style={{ paddingRight: 44 }} />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer", fontSize: 16 }}>
                  {showPass ? "🙈" : "👁"}
                </button>
              </div>
            </div>

            <div style={{ textAlign: "right" }}>
              <Link href="/forgot-password" style={{ color: "#00d4aa", fontSize: 13, textDecoration: "none" }}>Forgot password?</Link>
            </div>

            <button type="submit" className="btn-primary" disabled={loading} style={{ padding: "14px", fontSize: 16 }}>
              {loading ? "Logging in..." : "Login →"}
            </button>
          </form>

          <div style={{ textAlign: "center", marginTop: 20, color: "var(--text-muted)", fontSize: 14 }}>
            Don't have an account?{" "}
            <Link href="/signup" style={{ color: "#00d4aa", textDecoration: "none", fontWeight: 600 }}>Sign up here</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

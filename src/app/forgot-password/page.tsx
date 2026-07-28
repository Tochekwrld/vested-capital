"use client";
import { useState } from "react";
import Link from "next/link";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const res = await fetch("/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const data = await res.json();
    if (!res.ok) { setError(data.error); } else { setSent(true); }
    setLoading(false);
  }

  return (
    <div style={{ background: "var(--deep-black)", minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
      <div style={{ width: "100%", maxWidth: 420 }}>
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <Link href="/" style={{ color: "#00d4aa", fontFamily: "Syne", fontWeight: 700, fontSize: 20, textDecoration: "none" }}>VESTED CAPITAL</Link>
          <h1 style={{ fontFamily: "Syne", fontSize: 26, fontWeight: 700, marginTop: 20, marginBottom: 8 }}>Reset Password</h1>
          <p style={{ color: "var(--text-muted)", fontSize: 14 }}>We'll send a reset link to your email</p>
        </div>

        <div className="vc-card" style={{ padding: 32 }}>
          {sent ? (
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: 48, marginBottom: 16 }}>📧</div>
              <h3 style={{ fontFamily: "Syne", fontWeight: 700, marginBottom: 12, color: "#00ff88" }}>Email Sent!</h3>
              <p style={{ color: "var(--text-secondary)", fontSize: 14, marginBottom: 24 }}>
                If your email is registered, you'll receive a password reset link shortly. Check your inbox and spam folder.
              </p>
              <Link href="/login"><button className="btn-primary" style={{ width: "100%" }}>Back to Login</button></Link>
            </div>
          ) : (
            <>
              {error && (
                <div style={{ marginBottom: 20, padding: "12px 16px", background: "rgba(255,71,87,0.1)", border: "1px solid rgba(255,71,87,0.3)", borderRadius: 10, color: "#ff4757", fontSize: 14 }}>{error}</div>
              )}
              <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                <div>
                  <label style={{ display: "block", color: "var(--text-secondary)", fontSize: 13, marginBottom: 6, fontWeight: 500 }}>Email Address</label>
                  <input className="vc-input" type="email" placeholder="your@email.com" required value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
                <button type="submit" className="btn-primary" disabled={loading} style={{ padding: 14, fontSize: 16 }}>
                  {loading ? "Sending..." : "Send Reset Link"}
                </button>
              </form>
              <div style={{ textAlign: "center", marginTop: 20, fontSize: 14, color: "var(--text-muted)" }}>
                <Link href="/login" style={{ color: "#00d4aa", textDecoration: "none" }}>← Back to Login</Link>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

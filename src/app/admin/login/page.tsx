"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLoginPage() {
  const router = useRouter();
  const [form, setForm] = useState({ username: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPass, setShowPass] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const res = await fetch("/api/admin/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const d = await res.json();
    if (!res.ok) { setError(d.error); setLoading(false); return; }
    window.location.href = "/admin/dashboard";
  }

  return (
    <div style={{ background: "var(--deep-black)", minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
      <div style={{ width: "100%", maxWidth: 400 }}>
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>🛡️</div>
          <h1 style={{ fontFamily: "Syne", fontSize: 26, fontWeight: 700, color: "#00d4aa", marginBottom: 4 }}>ADMIN PORTAL</h1>
          <p style={{ color: "var(--text-muted)", fontSize: 13 }}>Vested Capital Investments — Restricted Access</p>
        </div>

        <div className="vc-card" style={{ padding: 32 }}>
          {error && (
            <div style={{ marginBottom: 20, padding: "12px 16px", background: "rgba(255,71,87,0.1)", border: "1px solid rgba(255,71,87,0.3)", borderRadius: 10, color: "#ff4757", fontSize: 14 }}>{error}</div>
          )}
          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div>
              <label style={{ display: "block", color: "var(--text-secondary)", fontSize: 13, marginBottom: 6 }}>Username</label>
              <input className="vc-input" placeholder="Admin username" required autoComplete="username"
                value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} />
            </div>
            <div>
              <label style={{ display: "block", color: "var(--text-secondary)", fontSize: 13, marginBottom: 6 }}>Password</label>
              <div style={{ position: "relative" }}>
                <input className="vc-input" type={showPass ? "text" : "password"} placeholder="Admin password" required
                  value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })}
                  style={{ paddingRight: 44 }} autoComplete="current-password" />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer" }}>
                  {showPass ? "🙈" : "👁"}
                </button>
              </div>
            </div>
            <button type="submit" className="btn-primary" disabled={loading} style={{ padding: 14, fontSize: 16 }}>
              {loading ? "Authenticating..." : "Login to Admin →"}
            </button>
          </form>
        </div>

        <div style={{ textAlign: "center", marginTop: 16, color: "var(--text-muted)", fontSize: 12 }}>
          🔒 5 failed attempts will lock you out for 5 minutes
        </div>
      </div>
    </div>
  );
}

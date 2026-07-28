"use client";
import { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

function ResetForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";
  const [form, setForm] = useState({ password: "", confirm: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (form.password !== form.confirm) { setError("Passwords do not match"); return; }
    setLoading(true);
    const res = await fetch("/api/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, password: form.password }),
    });
    const data = await res.json();
    if (!res.ok) { setError(data.error); setLoading(false); return; }
    setSuccess(true);
    setTimeout(() => router.push("/login"), 2000);
  }

  return (
    <div style={{ background: "var(--deep-black)", minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
      <div style={{ width: "100%", maxWidth: 420 }}>
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <Link href="/" style={{ color: "#00d4aa", fontFamily: "Syne", fontWeight: 700, fontSize: 20, textDecoration: "none" }}>VESTED CAPITAL</Link>
          <h1 style={{ fontFamily: "Syne", fontSize: 26, fontWeight: 700, marginTop: 20, marginBottom: 8 }}>Set New Password</h1>
        </div>
        <div className="vc-card" style={{ padding: 32 }}>
          {success ? (
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: 48, marginBottom: 16 }}>✅</div>
              <h3 style={{ fontFamily: "Syne", color: "#00ff88", marginBottom: 8 }}>Password Reset!</h3>
              <p style={{ color: "var(--text-muted)", fontSize: 14 }}>Redirecting to login...</p>
            </div>
          ) : (
            <>
              {error && <div style={{ marginBottom: 16, padding: "12px 16px", background: "rgba(255,71,87,0.1)", border: "1px solid rgba(255,71,87,0.3)", borderRadius: 10, color: "#ff4757", fontSize: 14 }}>{error}</div>}
              <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                <div>
                  <label style={{ display: "block", color: "var(--text-secondary)", fontSize: 13, marginBottom: 6 }}>New Password</label>
                  <input className="vc-input" type="password" placeholder="Min. 8 characters" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
                </div>
                <div>
                  <label style={{ display: "block", color: "var(--text-secondary)", fontSize: 13, marginBottom: 6 }}>Confirm Password</label>
                  <input className="vc-input" type="password" placeholder="Re-enter password" required value={form.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })} />
                </div>
                <button type="submit" className="btn-primary" disabled={loading} style={{ padding: 14, fontSize: 16 }}>
                  {loading ? "Resetting..." : "Reset Password"}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return <Suspense><ResetForm /></Suspense>;
}

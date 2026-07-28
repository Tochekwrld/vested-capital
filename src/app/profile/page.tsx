"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import DashboardLayout from "@/components/DashboardLayout";

interface UserData {
  id: string; fullName: string; displayName: string; email: string; phone: string;
  telegramId: string; referralCode: string; createdAt: string; isActive: boolean;
}

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<UserData | null>(null);
  const [tab, setTab] = useState<"info" | "security" | "telegram" | "settings">("info");
  const [form, setForm] = useState({ displayName: "", phone: "" });
  const [pwForm, setPwForm] = useState({ currentPassword: "", newPassword: "", confirm: "" });
  const [tgCode, setTgCode] = useState("");
  const [deletePass, setDeletePass] = useState("");
  const [showDelete, setShowDelete] = useState(false);
  const [msg, setMsg] = useState({ text: "", type: "" });
  const [loading, setLoading] = useState(false);

  async function loadUser() {
    const res = await fetch("/api/auth/me");
    if (!res.ok) { window.location.href = "/login"; return; }
    const u = await res.json();
    setUser(u);
    setForm({ displayName: u.displayName, phone: u.phone });
  }

  useEffect(() => { loadUser(); }, [router]);

  function showMsg(text: string, type: "success" | "error") {
    setMsg({ text, type });
    setTimeout(() => setMsg({ text: "", type: "" }), 4000);
  }

  async function updateProfile(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "update_profile", ...form }),
    });
    const d = await res.json();
    if (!res.ok) { showMsg(d.error, "error"); } else { showMsg("Profile updated successfully!", "success"); await loadUser(); }
    setLoading(false);
  }

  async function changePassword(e: React.FormEvent) {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirm) { showMsg("Passwords do not match", "error"); return; }
    setLoading(true);
    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "change_password", currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword }),
    });
    const d = await res.json();
    if (!res.ok) { showMsg(d.error, "error"); } else { showMsg("Password changed successfully!", "success"); setPwForm({ currentPassword: "", newPassword: "", confirm: "" }); }
    setLoading(false);
  }

  async function generateTgCode() {
    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "generate_telegram_code" }),
    });
    const d = await res.json();
    if (d.code) setTgCode(d.code);
  }

  async function deleteAccount() {
    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "delete_account", password: deletePass }),
    });
    const d = await res.json();
    if (!res.ok) { showMsg(d.error, "error"); return; }
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
  }

  const TABS = [
    { key: "info", label: "👤 Info" },
    { key: "security", label: "🔐 Security" },
    { key: "telegram", label: "📱 Telegram" },
    { key: "settings", label: "⚙️ Settings" },
  ] as const;

  return (
    <DashboardLayout user={user ? { displayName: user.displayName, email: user.email, isActive: user.isActive } : undefined}>
      <div style={{ maxWidth: 720, margin: "0 auto" }}>
        <div style={{ marginBottom: 28 }}>
          <h1 style={{ fontFamily: "Syne", fontSize: 26, fontWeight: 700, marginBottom: 6 }}>Profile</h1>
          <p style={{ color: "var(--text-muted)", fontSize: 14 }}>Manage your account information and settings</p>
        </div>

        {msg.text && (
          <div className={`toast ${msg.type === "success" ? "toast-success" : "toast-error"}`}>
            {msg.text}
          </div>
        )}

        {/* User card */}
        {user && (
          <div className="vc-card" style={{ padding: 24, marginBottom: 20, display: "flex", alignItems: "center", gap: 20 }}>
            <div style={{
              width: 64, height: 64, borderRadius: "50%",
              background: "linear-gradient(135deg,#00d4aa,#0094ff)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontFamily: "Syne", fontWeight: 700, fontSize: 28, color: "#020d0f", flexShrink: 0,
            }}>{user.displayName[0]?.toUpperCase()}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: "Syne", fontWeight: 700, fontSize: 20 }}>{user.displayName}</div>
              <div style={{ color: "var(--text-muted)", fontSize: 13 }}>{user.email}</div>
              <div style={{ color: "var(--text-muted)", fontSize: 12, marginTop: 4 }}>
                Member since {new Date(user.createdAt).toLocaleDateString("en-NG", { month: "long", year: "numeric" })}
              </div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ color: "var(--text-muted)", fontSize: 11 }}>Referral Code</div>
              <div style={{ fontFamily: "Syne", fontWeight: 700, color: "#00d4aa", letterSpacing: 2, fontSize: 16 }}>{user.referralCode}</div>
              <span className={`badge ${user.isActive ? "badge-success" : "badge-pending"}`} style={{ fontSize: 11, marginTop: 4 }}>
                {user.isActive ? "● Active" : "⏸ Inactive"}
              </span>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div style={{ display: "flex", gap: 4, marginBottom: 20, background: "var(--ocean-dark)", borderRadius: 12, padding: 4 }}>
          {TABS.map((t) => (
            <button key={t.key} onClick={() => setTab(t.key)}
              style={{
                flex: 1, padding: "10px 8px", borderRadius: 10, border: "none", cursor: "pointer",
                background: tab === t.key ? "rgba(0,212,170,0.15)" : "transparent",
                color: tab === t.key ? "#00d4aa" : "var(--text-muted)",
                fontWeight: tab === t.key ? 600 : 400, fontSize: 13, transition: "all 0.2s",
              }}>{t.label}</button>
          ))}
        </div>

        {/* Info Tab */}
        {tab === "info" && (
          <div className="vc-card" style={{ padding: 24 }}>
            <h3 style={{ fontFamily: "Syne", fontWeight: 700, fontSize: 16, marginBottom: 20 }}>Edit Profile</h3>
            <form onSubmit={updateProfile} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div>
                <label style={{ display: "block", color: "var(--text-secondary)", fontSize: 13, marginBottom: 6 }}>Full Name</label>
                <input className="vc-input" value={user?.fullName || ""} disabled style={{ opacity: 0.6 }} />
                <div style={{ color: "var(--text-muted)", fontSize: 11, marginTop: 4 }}>Full name cannot be changed</div>
              </div>
              <div>
                <label style={{ display: "block", color: "var(--text-secondary)", fontSize: 13, marginBottom: 6 }}>Display Name *</label>
                <input className="vc-input" value={form.displayName} onChange={(e) => setForm({ ...form, displayName: e.target.value })} required />
              </div>
              <div>
                <label style={{ display: "block", color: "var(--text-secondary)", fontSize: 13, marginBottom: 6 }}>Email Address</label>
                <input className="vc-input" value={user?.email || ""} disabled style={{ opacity: 0.6 }} />
                <div style={{ color: "var(--text-muted)", fontSize: 11, marginTop: 4 }}>Email cannot be changed</div>
              </div>
              <div>
                <label style={{ display: "block", color: "var(--text-secondary)", fontSize: 13, marginBottom: 6 }}>Phone Number *</label>
                <input className="vc-input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required />
              </div>
              <button type="submit" className="btn-primary" disabled={loading} style={{ padding: 12, fontSize: 15 }}>
                {loading ? "Saving..." : "Save Changes"}
              </button>
            </form>
          </div>
        )}

        {/* Security Tab */}
        {tab === "security" && (
          <div className="vc-card" style={{ padding: 24 }}>
            <h3 style={{ fontFamily: "Syne", fontWeight: 700, fontSize: 16, marginBottom: 20 }}>Change Password</h3>
            <form onSubmit={changePassword} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {[
                { key: "currentPassword", label: "Current Password" },
                { key: "newPassword", label: "New Password" },
                { key: "confirm", label: "Confirm New Password" },
              ].map((f) => (
                <div key={f.key}>
                  <label style={{ display: "block", color: "var(--text-secondary)", fontSize: 13, marginBottom: 6 }}>{f.label} *</label>
                  <input className="vc-input" type="password" required
                    value={(pwForm as Record<string, string>)[f.key]}
                    onChange={(e) => setPwForm({ ...pwForm, [f.key]: e.target.value })} />
                </div>
              ))}
              <button type="submit" className="btn-primary" disabled={loading} style={{ padding: 12 }}>
                {loading ? "Changing..." : "Change Password"}
              </button>
            </form>
          </div>
        )}

        {/* Telegram Tab */}
        {tab === "telegram" && (
          <div className="vc-card" style={{ padding: 24 }}>
            <h3 style={{ fontFamily: "Syne", fontWeight: 700, fontSize: 16, marginBottom: 8 }}>Connect Telegram</h3>
            <p style={{ color: "var(--text-muted)", fontSize: 14, marginBottom: 20 }}>
              Link your Telegram account to receive deposit notifications and updates from the bot.
            </p>
            {user?.telegramId ? (
              <div style={{ padding: "16px 20px", background: "rgba(0,255,136,0.08)", borderRadius: 10, border: "1px solid rgba(0,255,136,0.2)", marginBottom: 16 }}>
                <div style={{ color: "#00ff88", fontWeight: 600 }}>✅ Telegram Connected</div>
                <div style={{ color: "var(--text-muted)", fontSize: 13, marginTop: 4 }}>ID: {user.telegramId}</div>
              </div>
            ) : (
              <>
                <div style={{ marginBottom: 20 }}>
                  <div style={{ marginBottom: 12 }}>
                    <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 8 }}>Steps to connect:</div>
                    {["1. Click 'Generate Code' below", "2. Copy the 6-digit code", "3. Open @vestedcapital_bot on Telegram", "4. Send: /connect YOUR_CODE"].map((s, i) => (
                      <div key={i} style={{ color: "var(--text-secondary)", fontSize: 13, padding: "4px 0" }}>{s}</div>
                    ))}
                  </div>
                  {tgCode ? (
                    <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "16px 20px", background: "rgba(0,212,170,0.08)", borderRadius: 10, border: "1px solid rgba(0,212,170,0.3)" }}>
                      <div>
                        <div style={{ color: "var(--text-muted)", fontSize: 12 }}>Your verification code (valid 10 min)</div>
                        <div style={{ fontFamily: "Syne", fontWeight: 800, fontSize: 28, letterSpacing: 6, color: "#00d4aa" }}>{tgCode}</div>
                      </div>
                      <button onClick={() => navigator.clipboard.writeText(tgCode)}
                        className="btn-secondary" style={{ padding: "8px 16px", fontSize: 13 }}>Copy</button>
                    </div>
                  ) : (
                    <button className="btn-primary" onClick={generateTgCode} style={{ padding: "12px 24px" }}>
                      Generate Code
                    </button>
                  )}
                </div>
                <a href="https://t.me/vestedcapital_bot" target="_blank" rel="noreferrer">
                  <button className="btn-secondary" style={{ width: "100%", padding: "12px" }}>
                    📱 Open @vestedcapital_bot
                  </button>
                </a>
              </>
            )}
          </div>
        )}

        {/* Settings Tab */}
        {tab === "settings" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <div className="vc-card" style={{ padding: 24 }}>
              <h3 style={{ fontFamily: "Syne", fontWeight: 700, fontSize: 16, marginBottom: 16 }}>Legal</h3>
              {["Terms & Conditions", "Privacy Policy"].map((item) => (
                <div key={item} style={{ padding: "14px 0", borderBottom: "1px solid var(--border-color)", display: "flex", justifyContent: "space-between", alignItems: "center", cursor: "pointer" }}>
                  <span style={{ fontSize: 14 }}>{item}</span>
                  <span style={{ color: "var(--text-muted)" }}>→</span>
                </div>
              ))}
            </div>

            <div className="vc-card" style={{ padding: 24, borderColor: "rgba(255,71,87,0.3)" }}>
              <h3 style={{ fontFamily: "Syne", fontWeight: 700, fontSize: 16, marginBottom: 8, color: "#ff4757" }}>⚠️ Danger Zone</h3>
              <p style={{ color: "var(--text-muted)", fontSize: 14, marginBottom: 16 }}>
                Deleting your account is permanent and cannot be undone. All data will be removed.
              </p>
              {!showDelete ? (
                <button onClick={() => setShowDelete(true)}
                  style={{ padding: "10px 20px", borderRadius: 10, border: "1px solid rgba(255,71,87,0.4)", background: "rgba(255,71,87,0.08)", color: "#ff4757", cursor: "pointer", fontWeight: 600, fontSize: 14 }}>
                  Delete Account
                </button>
              ) : (
                <div>
                  <input className="vc-input" type="password" placeholder="Enter password to confirm"
                    value={deletePass} onChange={(e) => setDeletePass(e.target.value)} style={{ marginBottom: 12 }} />
                  <div style={{ display: "flex", gap: 8 }}>
                    <button onClick={deleteAccount}
                      style={{ padding: "10px 20px", borderRadius: 10, border: "none", background: "#ff4757", color: "#fff", cursor: "pointer", fontWeight: 700 }}>
                      Confirm Delete
                    </button>
                    <button onClick={() => setShowDelete(false)} className="btn-secondary" style={{ padding: "10px 20px", fontSize: 14 }}>
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

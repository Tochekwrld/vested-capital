"use client";
import { useState, useEffect, useCallback } from "react";
import { formatNaira } from "@/lib/plans";

type AdminTab = "overview" | "deposits" | "withdrawals" | "users" | "settings" | "logs";

export default function AdminDashboard() {
  const [tab, setTab] = useState<AdminTab>("overview");
  const [loading, setLoading] = useState(true);

  const [overview, setOverview] = useState<{ stats: Record<string, string | number>; recentActivity: unknown[] } | null>(null);
  const [deposits, setDeposits] = useState<unknown[]>([]);
  const [depositTab, setDepositTab] = useState("pending");
  const [withdrawals, setWithdrawals] = useState<unknown[]>([]);
  const [withdrawalTab, setWithdrawalTab] = useState("pending");
  const [users, setUsers] = useState<unknown[]>([]);
  const [userSearch, setUserSearch] = useState("");
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [logs, setLogs] = useState<unknown[]>([]);
  const [actionModal, setActionModal] = useState<{ type: string; id: string; name?: string } | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [settingsSaved, setSettingsSaved] = useState(false);
  const [screenshotModal, setScreenshotModal] = useState<string | null>(null);

  useEffect(() => {
    async function checkAuth() {
      try {
        const res = await fetch("/api/admin/overview");
        if (!res.ok) { window.location.href = "/admin/login"; return; }
        const d = await res.json();
        setOverview(d);
      } catch {
        window.location.href = "/admin/login";
      }
      setLoading(false);
    }
    checkAuth();
  }, []);

  const loadDeposits = useCallback(async (status = depositTab) => {
    const res = await fetch(`/api/admin/deposits?status=${status}`);
    if (res.ok) { const d = await res.json(); setDeposits(d.deposits); }
  }, [depositTab]);

  const loadWithdrawals = useCallback(async (status = withdrawalTab) => {
    const res = await fetch(`/api/admin/withdrawals?status=${status}`);
    if (res.ok) { const d = await res.json(); setWithdrawals(d.withdrawals); }
  }, [withdrawalTab]);

  const loadUsers = useCallback(async (search = "") => {
    const res = await fetch(`/api/admin/users?search=${encodeURIComponent(search)}`);
    if (res.ok) { const d = await res.json(); setUsers(d.users); }
  }, []);

  const loadSettings = useCallback(async () => {
    const res = await fetch("/api/admin/settings");
    if (res.ok) { const d = await res.json(); setSettings(d.settings); }
  }, []);

  const loadLogs = useCallback(async () => {
    const res = await fetch("/api/admin/logs");
    if (res.ok) { const d = await res.json(); setLogs(d.logs); }
  }, []);

  const loadOverview = useCallback(async () => {
    const res = await fetch("/api/admin/overview");
    if (res.ok) setOverview(await res.json());
  }, []);

  useEffect(() => {
    if (tab === "deposits") loadDeposits();
    if (tab === "withdrawals") loadWithdrawals();
    if (tab === "users") loadUsers();
    if (tab === "settings") loadSettings();
    if (tab === "logs") loadLogs();
  }, [tab, loadDeposits, loadWithdrawals, loadUsers, loadSettings, loadLogs]);

  async function handleDepositAction(depositId: string, action: "verify" | "reject", reason = "") {
    const res = await fetch("/api/admin/deposits", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ depositId, action, reason }),
    });
    if (!res.ok) { const d = await res.json(); alert(d.error || "Action failed"); return; }
    setActionModal(null);
    setRejectReason("");
    loadDeposits(depositTab);
    loadOverview();
  }

  async function handleWithdrawalAction(withdrawalId: string, action: "approve" | "reject", reason = "") {
    await fetch("/api/admin/withdrawals", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ withdrawalId, action, reason }),
    });
    setActionModal(null);
    setRejectReason("");
    loadWithdrawals(withdrawalTab);
    loadOverview();
  }

  async function handleUserAction(userId: string, action: "suspend" | "unsuspend") {
    await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, action }),
    });
    loadUsers(userSearch);
  }

  async function saveSettings() {
    await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ updates: settings }),
    });
    setSettingsSaved(true);
    setTimeout(() => setSettingsSaved(false), 2000);
  }

  async function clearLogs() {
    if (!confirm("Clear all audit logs? This cannot be undone.")) return;
    await fetch("/api/admin/logs", { method: "DELETE" });
    loadLogs();
  }

  async function logout() {
    await fetch("/api/admin/auth", { method: "DELETE" });
    window.location.href = "/admin/login";
  }

  if (loading) return (
    <div style={{ minHeight: "100vh", background: "var(--deep-black)", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ textAlign: "center" }}>
        <div style={{ width: 40, height: 40, border: "3px solid rgba(0,212,170,0.2)", borderTopColor: "#00d4aa", borderRadius: "50%", animation: "spin 1s linear infinite", margin: "0 auto 16px" }} />
        <p style={{ color: "var(--text-muted)" }}>Loading admin panel...</p>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );

  const stats = (overview?.stats || {}) as Record<string, string | number>;

  const TABS: { key: AdminTab; label: string }[] = [
    { key: "overview", label: "📊 Overview" },
    { key: "deposits", label: "💳 Deposits" },
    { key: "withdrawals", label: "💸 Withdrawals" },
    { key: "users", label: "👥 Users" },
    { key: "settings", label: "⚙️ Settings" },
    { key: "logs", label: "📋 Audit Log" },
  ];

  return (
    <div style={{ background: "var(--deep-black)", minHeight: "100vh" }}>
      {/* Top bar */}
      <div style={{ background: "var(--ocean-dark)", borderBottom: "1px solid var(--border-color)", padding: "12px 20px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 20 }}>🛡️</span>
          <span style={{ fontFamily: "Syne, sans-serif", fontWeight: 700, color: "#00d4aa", fontSize: 15 }}>VESTED CAPITAL — ADMIN</span>
        </div>
        <button onClick={logout} style={{ background: "rgba(255,71,87,0.12)", border: "1px solid rgba(255,71,87,0.3)", color: "#ff4757", padding: "7px 16px", borderRadius: 8, cursor: "pointer", fontSize: 13, fontWeight: 600 }}>
          Logout
        </button>
      </div>

      <div style={{ display: "flex", minHeight: "calc(100vh - 52px)" }}>
        {/* Sidebar */}
        <aside style={{ width: 210, background: "var(--ocean-dark)", borderRight: "1px solid var(--border-color)", padding: "16px 10px", flexShrink: 0 }}>
          {TABS.map((t) => (
            <button key={t.key} onClick={() => setTab(t.key)}
              style={{
                width: "100%", padding: "10px 12px", borderRadius: 10, border: "none",
                background: tab === t.key ? "rgba(0,212,170,0.12)" : "transparent",
                color: tab === t.key ? "#00d4aa" : "var(--text-secondary)",
                fontWeight: tab === t.key ? 600 : 400, fontSize: 13, cursor: "pointer",
                textAlign: "left", marginBottom: 2,
                borderLeft: tab === t.key ? "3px solid #00d4aa" : "3px solid transparent",
              }}>{t.label}</button>
          ))}
        </aside>

        {/* Main content */}
        <main style={{ flex: 1, padding: "24px 24px", overflowY: "auto" }}>

          {/* ── OVERVIEW ── */}
          {tab === "overview" && (
            <div>
              <h2 style={{ fontFamily: "Syne, sans-serif", fontSize: 22, fontWeight: 700, marginBottom: 24 }}>Platform Overview</h2>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(175px,1fr))", gap: 14, marginBottom: 28 }}>
                {[
                  { label: "Total Users", value: stats.totalUsers ?? 0, icon: "👥", color: "#00d4aa" },
                  { label: "Active Users", value: stats.activeUsers ?? 0, icon: "✅", color: "#00ff88" },
                  { label: "Pending Deposits", value: stats.pendingDeposits ?? 0, icon: "⏳", color: "#ffc107" },
                  { label: "Pending Withdrawals", value: stats.pendingWithdrawals ?? 0, icon: "⏳", color: "#ffc107" },
                  { label: "Total Deposits", value: formatNaira(String(stats.totalDeposits ?? 0)), icon: "💳", color: "#0094ff" },
                  { label: "Total Withdrawals", value: formatNaira(String(stats.totalWithdrawals ?? 0)), icon: "💸", color: "#ff4757" },
                  { label: "Earnings Paid", value: formatNaira(String(stats.totalEarnings ?? 0)), icon: "📈", color: "#9b59b6" },
                  { label: "Total Referrals", value: stats.totalReferrals ?? 0, icon: "🤝", color: "#f39c12" },
                ].map((s) => (
                  <div key={s.label} className="vc-card" style={{ padding: 16 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                      <span style={{ color: "var(--text-muted)", fontSize: 11 }}>{s.label}</span>
                      <span style={{ fontSize: 16 }}>{s.icon}</span>
                    </div>
                    <div style={{ fontFamily: "Syne, sans-serif", fontWeight: 700, fontSize: 20, color: s.color }}>{s.value}</div>
                  </div>
                ))}
              </div>
              <div className="vc-card" style={{ padding: 20 }}>
                <h3 style={{ fontFamily: "Syne, sans-serif", fontWeight: 700, marginBottom: 16, fontSize: 15 }}>Recent Activity</h3>
                <div style={{ overflowX: "auto" }}>
                  <table className="vc-table">
                    <thead><tr><th>User</th><th>Type</th><th>Amount</th><th>Status</th><th>Date</th></tr></thead>
                    <tbody>
                      {((overview?.recentActivity || []) as Array<Record<string, string>>).map((a) => (
                        <tr key={a.id}>
                          <td style={{ fontSize: 13 }}>{a.displayName}</td>
                          <td style={{ textTransform: "capitalize", fontSize: 13 }}>{String(a.type).replace(/_/g, " ")}</td>
                          <td style={{ fontWeight: 600, fontSize: 13 }}>{formatNaira(a.amount)}</td>
                          <td><span className={`badge ${a.status === "completed" ? "badge-success" : a.status === "pending" ? "badge-pending" : "badge-danger"}`}>{a.status}</span></td>
                          <td style={{ fontSize: 12, color: "var(--text-muted)" }}>{new Date(a.createdAt).toLocaleDateString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ── DEPOSITS ── */}
          {tab === "deposits" && (
            <div>
              <h2 style={{ fontFamily: "Syne, sans-serif", fontSize: 22, fontWeight: 700, marginBottom: 20 }}>Deposit Management</h2>
              <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
                {["pending", "verified", "rejected"].map((s) => (
                  <button key={s} onClick={() => { setDepositTab(s); loadDeposits(s); }}
                    style={{ padding: "8px 18px", borderRadius: 8, border: "none", cursor: "pointer", textTransform: "capitalize", fontWeight: 600, fontSize: 13,
                      background: depositTab === s ? "#00d4aa" : "rgba(0,212,170,0.1)", color: depositTab === s ? "#020d0f" : "#00d4aa" }}>
                    {s}
                  </button>
                ))}
                <button onClick={() => loadDeposits(depositTab)} style={{ marginLeft: "auto", padding: "8px 16px", borderRadius: 8, border: "1px solid var(--border-color)", background: "transparent", color: "var(--text-muted)", cursor: "pointer", fontSize: 13 }}>
                  🔄 Refresh
                </button>
              </div>

              <div className="vc-card" style={{ overflow: "hidden" }}>
                <div style={{ overflowX: "auto" }}>
                  <table className="vc-table">
                    <thead>
                      <tr>
                        <th>User</th>
                        <th>Amount</th>
                        <th>Reference</th>
                        <th>Date</th>
                        <th>Screenshot</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(deposits as Array<Record<string, string>>).map((d) => (
                        <tr key={d.id}>
                          <td>
                            <div style={{ fontWeight: 600, fontSize: 13 }}>{d.displayName}</div>
                            <div style={{ color: "var(--text-muted)", fontSize: 11 }}>{d.email}</div>
                            <div style={{ color: "var(--text-muted)", fontSize: 11 }}>{d.fullName}</div>
                          </td>
                          <td style={{ fontWeight: 700, color: "#00d4aa", fontSize: 15 }}>{formatNaira(d.amount)}</td>
                          <td style={{ fontFamily: "monospace", fontSize: 12, color: "#0094ff" }}>{d.referenceCode}</td>
                          <td style={{ fontSize: 12, color: "var(--text-muted)", whiteSpace: "nowrap" }}>
                            {new Date(d.createdAt).toLocaleDateString()}<br />
                            <span style={{ fontSize: 10 }}>{new Date(d.createdAt).toLocaleTimeString()}</span>
                          </td>
                          <td>
                            {d.screenshotPath ? (
                              <button
                                onClick={() => setScreenshotModal(d.screenshotPath)}
                                style={{
                                  padding: "6px 14px", borderRadius: 8, border: "1px solid rgba(0,212,170,0.3)",
                                  background: "rgba(0,212,170,0.1)", color: "#00d4aa", cursor: "pointer",
                                  fontWeight: 600, fontSize: 12, display: "flex", alignItems: "center", gap: 4,
                                }}>
                                📷 View
                              </button>
                            ) : (
                              <span style={{ color: "var(--text-muted)", fontSize: 12 }}>No screenshot</span>
                            )}
                          </td>
                          <td>
                            {depositTab === "pending" && (
                              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                                <button
                                  onClick={() => handleDepositAction(d.id, "verify")}
                                  style={{ padding: "7px 14px", borderRadius: 8, border: "none", background: "rgba(0,255,136,0.15)", color: "#00ff88", cursor: "pointer", fontWeight: 700, fontSize: 12, whiteSpace: "nowrap" }}>
                                  ✓ Verify
                                </button>
                                <button
                                  onClick={() => setActionModal({ type: "reject_deposit", id: d.id, name: d.displayName })}
                                  style={{ padding: "7px 14px", borderRadius: 8, border: "none", background: "rgba(255,71,87,0.15)", color: "#ff4757", cursor: "pointer", fontWeight: 700, fontSize: 12, whiteSpace: "nowrap" }}>
                                  ✗ Reject
                                </button>
                              </div>
                            )}
                            {depositTab === "verified" && (
                              <div>
                                <span className="badge badge-success">Verified</span>
                                <div style={{ color: "var(--text-muted)", fontSize: 10, marginTop: 4 }}>by {d.verifiedBy}</div>
                              </div>
                            )}
                            {depositTab === "rejected" && (
                              <div>
                                <span className="badge badge-danger">Rejected</span>
                                {d.adminNote && <div style={{ color: "#ff4757", fontSize: 10, marginTop: 4 }}>{d.adminNote}</div>}
                              </div>
                            )}
                          </td>
                        </tr>
                      ))}
                      {deposits.length === 0 && (
                        <tr><td colSpan={6} style={{ textAlign: "center", padding: 40, color: "var(--text-muted)" }}>
                          No {depositTab} deposits found
                        </td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ── WITHDRAWALS ── */}
          {tab === "withdrawals" && (
            <div>
              <h2 style={{ fontFamily: "Syne, sans-serif", fontSize: 22, fontWeight: 700, marginBottom: 20 }}>Withdrawal Management</h2>
              <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
                {["pending", "approved", "rejected"].map((s) => (
                  <button key={s} onClick={() => { setWithdrawalTab(s); loadWithdrawals(s); }}
                    style={{ padding: "8px 18px", borderRadius: 8, border: "none", cursor: "pointer", textTransform: "capitalize", fontWeight: 600, fontSize: 13,
                      background: withdrawalTab === s ? "#0094ff" : "rgba(0,148,255,0.1)", color: withdrawalTab === s ? "#fff" : "#0094ff" }}>
                    {s}
                  </button>
                ))}
                <button onClick={() => loadWithdrawals(withdrawalTab)} style={{ marginLeft: "auto", padding: "8px 16px", borderRadius: 8, border: "1px solid var(--border-color)", background: "transparent", color: "var(--text-muted)", cursor: "pointer", fontSize: 13 }}>
                  🔄 Refresh
                </button>
              </div>
              <div className="vc-card" style={{ overflow: "hidden" }}>
                <div style={{ overflowX: "auto" }}>
                  <table className="vc-table">
                    <thead><tr><th>User</th><th>Amount</th><th>Bank Details</th><th>Date</th><th>Status</th><th>Action</th></tr></thead>
                    <tbody>
                      {(withdrawals as Array<Record<string, string>>).map((w) => (
                        <tr key={w.id}>
                          <td>
                            <div style={{ fontWeight: 600, fontSize: 13 }}>{w.displayName}</div>
                            <div style={{ color: "var(--text-muted)", fontSize: 11 }}>{w.email}</div>
                          </td>
                          <td style={{ fontWeight: 700, color: "#ff4757", fontSize: 15 }}>{formatNaira(w.amount)}</td>
                          <td style={{ fontSize: 12 }}>
                            <div style={{ fontWeight: 600 }}>{w.accountName}</div>
                            <div style={{ color: "var(--text-muted)" }}>{w.bankName}</div>
                            <div style={{ color: "#0094ff", fontFamily: "monospace" }}>{w.accountNumber}</div>
                          </td>
                          <td style={{ fontSize: 12, color: "var(--text-muted)", whiteSpace: "nowrap" }}>
                            {new Date(w.createdAt).toLocaleDateString()}
                          </td>
                          <td>
                            <span className={`badge ${w.status === "approved" ? "badge-success" : w.status === "rejected" ? "badge-danger" : "badge-pending"}`}>
                              {w.status}
                            </span>
                          </td>
                          <td>
                            {w.status === "pending" && (
                              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                                <button onClick={() => handleWithdrawalAction(w.id, "approve")}
                                  style={{ padding: "7px 14px", borderRadius: 8, border: "none", background: "rgba(0,255,136,0.15)", color: "#00ff88", cursor: "pointer", fontWeight: 700, fontSize: 12, whiteSpace: "nowrap" }}>
                                  ✓ Approve
                                </button>
                                <button onClick={() => setActionModal({ type: "reject_withdrawal", id: w.id, name: w.displayName })}
                                  style={{ padding: "7px 14px", borderRadius: 8, border: "none", background: "rgba(255,71,87,0.15)", color: "#ff4757", cursor: "pointer", fontWeight: 700, fontSize: 12, whiteSpace: "nowrap" }}>
                                  ✗ Reject
                                </button>
                              </div>
                            )}
                            {w.status !== "pending" && w.adminNote && (
                              <div style={{ color: "var(--text-muted)", fontSize: 11 }}>{w.adminNote}</div>
                            )}
                          </td>
                        </tr>
                      ))}
                      {withdrawals.length === 0 && (
                        <tr><td colSpan={6} style={{ textAlign: "center", padding: 40, color: "var(--text-muted)" }}>
                          No {withdrawalTab} withdrawals
                        </td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ── USERS ── */}
          {tab === "users" && (
            <div>
              <h2 style={{ fontFamily: "Syne, sans-serif", fontSize: 22, fontWeight: 700, marginBottom: 20 }}>User Management</h2>
              <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
                <input className="vc-input" placeholder="Search by name, email, phone..." style={{ maxWidth: 380, padding: "10px 14px" }}
                  value={userSearch} onChange={(e) => setUserSearch(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && loadUsers(userSearch)} />
                <button className="btn-primary" onClick={() => loadUsers(userSearch)} style={{ padding: "10px 20px", fontSize: 13 }}>Search</button>
                <button onClick={() => { setUserSearch(""); loadUsers(""); }} style={{ padding: "10px 16px", borderRadius: 8, border: "1px solid var(--border-color)", background: "transparent", color: "var(--text-muted)", cursor: "pointer", fontSize: 13 }}>Clear</button>
              </div>
              <div className="vc-card" style={{ overflow: "hidden" }}>
                <div style={{ overflowX: "auto" }}>
                  <table className="vc-table">
                    <thead><tr><th>User</th><th>Phone</th><th>Joined</th><th>Balance</th><th>Plan</th><th>Status</th><th>Action</th></tr></thead>
                    <tbody>
                      {(users as Array<Record<string, string | boolean>>).map((u) => (
                        <tr key={u.id as string}>
                          <td>
                            <div style={{ fontWeight: 600, fontSize: 13 }}>{u.displayName as string}</div>
                            <div style={{ color: "var(--text-muted)", fontSize: 11 }}>{u.email as string}</div>
                          </td>
                          <td style={{ fontSize: 13 }}>{u.phone as string}</td>
                          <td style={{ fontSize: 12, color: "var(--text-muted)" }}>{new Date(u.createdAt as string).toLocaleDateString()}</td>
                          <td style={{ fontWeight: 600, color: "#00d4aa", fontSize: 13 }}>{formatNaira(u.mainBalance as string || "0")}</td>
                          <td style={{ fontSize: 12 }}>{u.firstPlan as string || "None"}</td>
                          <td>
                            <span className={`badge ${u.isSuspended ? "badge-danger" : u.isActive ? "badge-success" : "badge-pending"}`}>
                              {u.isSuspended ? "Suspended" : u.isActive ? "Active" : "Inactive"}
                            </span>
                          </td>
                          <td>
                            <button onClick={() => handleUserAction(u.id as string, u.isSuspended ? "unsuspend" : "suspend")}
                              style={{ padding: "6px 12px", borderRadius: 6, border: "none", cursor: "pointer", fontWeight: 600, fontSize: 12,
                                background: u.isSuspended ? "rgba(0,255,136,0.15)" : "rgba(255,71,87,0.15)",
                                color: u.isSuspended ? "#00ff88" : "#ff4757" }}>
                              {u.isSuspended ? "Unsuspend" : "Suspend"}
                            </button>
                          </td>
                        </tr>
                      ))}
                      {users.length === 0 && (
                        <tr><td colSpan={7} style={{ textAlign: "center", padding: 40, color: "var(--text-muted)" }}>No users found</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ── SETTINGS ── */}
          {tab === "settings" && (
            <div style={{ maxWidth: 580 }}>
              <h2 style={{ fontFamily: "Syne, sans-serif", fontSize: 22, fontWeight: 700, marginBottom: 24 }}>Platform Settings</h2>
              {settingsSaved && (
                <div style={{ marginBottom: 16, padding: "12px 16px", background: "rgba(0,255,136,0.1)", border: "1px solid rgba(0,255,136,0.3)", borderRadius: 10, color: "#00ff88", fontWeight: 600 }}>
                  ✓ Settings saved successfully!
                </div>
              )}
              <div className="vc-card" style={{ padding: 24, marginBottom: 20 }}>
                <h3 style={{ fontFamily: "Syne, sans-serif", fontWeight: 700, marginBottom: 16, color: "#00d4aa", fontSize: 15 }}>🏦 Bank Details</h3>
                {[
                  { key: "bank_account_name", label: "Account Name" },
                  { key: "bank_name", label: "Bank Name" },
                  { key: "bank_account_number", label: "Account Number" },
                ].map((f) => (
                  <div key={f.key} style={{ marginBottom: 14 }}>
                    <label style={{ display: "block", color: "var(--text-secondary)", fontSize: 13, marginBottom: 6 }}>{f.label}</label>
                    <input className="vc-input" value={settings[f.key] || ""} onChange={(e) => setSettings({ ...settings, [f.key]: e.target.value })} />
                  </div>
                ))}
              </div>
              <div className="vc-card" style={{ padding: 24, marginBottom: 20 }}>
                <h3 style={{ fontFamily: "Syne, sans-serif", fontWeight: 700, marginBottom: 16, color: "#00d4aa", fontSize: 15 }}>🔐 Access Control</h3>
                {[
                  { key: "master_link_active", label: "Master Link Active" },
                  { key: "maintenance_mode", label: "Maintenance Mode" },
                  { key: "registration_open", label: "Registration Open" },
                ].map((f) => (
                  <div key={f.key} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                    <span style={{ fontSize: 14 }}>{f.label}</span>
                    <button onClick={() => setSettings({ ...settings, [f.key]: settings[f.key] === "true" ? "false" : "true" })}
                      style={{ width: 52, height: 28, borderRadius: 14, border: "none", cursor: "pointer", position: "relative", transition: "background 0.2s",
                        background: settings[f.key] === "true" ? "#00d4aa" : "rgba(255,255,255,0.15)" }}>
                      <div style={{ position: "absolute", top: 3, width: 22, height: 22, borderRadius: "50%", background: "#fff",
                        left: settings[f.key] === "true" ? 27 : 3, transition: "left 0.2s" }} />
                    </button>
                  </div>
                ))}
              </div>
              <div className="vc-card" style={{ padding: 24, marginBottom: 20 }}>
                <h3 style={{ fontFamily: "Syne, sans-serif", fontWeight: 700, marginBottom: 16, color: "#00d4aa", fontSize: 15 }}>📱 Telegram</h3>
                {[
                  { key: "telegram_channel_link", label: "Channel Link" },
                  { key: "telegram_bot_link", label: "Bot Link" },
                ].map((f) => (
                  <div key={f.key} style={{ marginBottom: 14 }}>
                    <label style={{ display: "block", color: "var(--text-secondary)", fontSize: 13, marginBottom: 6 }}>{f.label}</label>
                    <input className="vc-input" value={settings[f.key] || ""} onChange={(e) => setSettings({ ...settings, [f.key]: e.target.value })} />
                  </div>
                ))}
              </div>
              <button className="btn-primary" onClick={saveSettings} style={{ padding: "14px 32px", fontSize: 16 }}>
                Save All Settings
              </button>
            </div>
          )}

          {/* ── AUDIT LOG ── */}
          {tab === "logs" && (
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                <h2 style={{ fontFamily: "Syne, sans-serif", fontSize: 22, fontWeight: 700 }}>Audit Log</h2>
                <button onClick={clearLogs}
                  style={{ padding: "8px 18px", borderRadius: 8, border: "1px solid rgba(255,71,87,0.4)", background: "rgba(255,71,87,0.08)", color: "#ff4757", cursor: "pointer", fontWeight: 600, fontSize: 13 }}>
                  🗑 Clear All
                </button>
              </div>
              <div className="vc-card" style={{ overflow: "hidden" }}>
                <div style={{ overflowX: "auto" }}>
                  <table className="vc-table">
                    <thead><tr><th>Admin</th><th>Action</th><th>Details</th><th>Date</th></tr></thead>
                    <tbody>
                      {(logs as Array<Record<string, string>>).map((l) => (
                        <tr key={l.id}>
                          <td style={{ fontWeight: 600, fontSize: 13 }}>{l.adminUsername}</td>
                          <td><span className="badge badge-info" style={{ fontSize: 11 }}>{l.action}</span></td>
                          <td style={{ color: "var(--text-muted)", fontSize: 13 }}>{l.details}</td>
                          <td style={{ fontSize: 12, color: "var(--text-muted)", whiteSpace: "nowrap" }}>{new Date(l.createdAt).toLocaleString()}</td>
                        </tr>
                      ))}
                      {logs.length === 0 && (
                        <tr><td colSpan={4} style={{ textAlign: "center", padding: 40, color: "var(--text-muted)" }}>No audit logs</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* ── SCREENSHOT MODAL ── */}
      {screenshotModal && (
        <div
          onClick={() => setScreenshotModal(null)}
          style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.92)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 9999, padding: 20 }}>
          <div onClick={(e) => e.stopPropagation()} style={{ position: "relative", maxWidth: "90vw", maxHeight: "90vh" }}>
            <button
              onClick={() => setScreenshotModal(null)}
              style={{ position: "absolute", top: -40, right: 0, background: "rgba(255,71,87,0.2)", border: "1px solid rgba(255,71,87,0.4)", color: "#ff4757", borderRadius: 8, padding: "6px 14px", cursor: "pointer", fontWeight: 700, fontSize: 14 }}>
              ✕ Close
            </button>
            <div style={{ background: "var(--ocean-dark)", borderRadius: 12, padding: 8, border: "1px solid var(--border-color)" }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={screenshotModal}
                alt="Deposit screenshot"
                style={{ maxWidth: "85vw", maxHeight: "80vh", borderRadius: 8, display: "block", objectFit: "contain" }}
              />
            </div>
            <div style={{ textAlign: "center", marginTop: 10, color: "var(--text-muted)", fontSize: 12 }}>
              Click outside or ✕ to close
            </div>
          </div>
        </div>
      )}

      {/* ── REJECT MODAL ── */}
      {actionModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.8)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 9998 }}>
          <div className="vc-card" style={{ padding: 28, maxWidth: 440, width: "90%" }}>
            <h3 style={{ fontFamily: "Syne, sans-serif", fontWeight: 700, marginBottom: 8, fontSize: 16 }}>
              Reject {actionModal.type === "reject_deposit" ? "Deposit" : "Withdrawal"}
            </h3>
            <p style={{ color: "var(--text-muted)", fontSize: 13, marginBottom: 16 }}>User: <strong>{actionModal.name}</strong></p>
            <textarea
              placeholder="Enter reason for rejection (shown to user)..."
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              style={{ width: "100%", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(0,212,170,0.2)", borderRadius: 10, color: "var(--text-primary)", padding: 12, fontSize: 14, minHeight: 90, resize: "vertical", outline: "none", fontFamily: "Inter, sans-serif", marginBottom: 16 }}
            />
            <div style={{ display: "flex", gap: 10 }}>
              <button
                onClick={() => {
                  if (actionModal.type === "reject_deposit") handleDepositAction(actionModal.id, "reject", rejectReason);
                  else handleWithdrawalAction(actionModal.id, "reject", rejectReason);
                }}
                style={{ flex: 1, padding: "12px", borderRadius: 10, border: "none", background: "#ff4757", color: "#fff", cursor: "pointer", fontWeight: 700, fontSize: 14 }}>
                Confirm Reject
              </button>
              <button onClick={() => { setActionModal(null); setRejectReason(""); }} className="btn-secondary" style={{ flex: 1, padding: "12px", fontSize: 14 }}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

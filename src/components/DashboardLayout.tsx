"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const NAV_LINKS = [
  { href: "/dashboard", label: "Dashboard", icon: "⊞" },
  { href: "/plans", label: "Plans", icon: "📊" },
  { href: "/deposit", label: "Deposit", icon: "💳" },
  { href: "/withdrawal", label: "Withdrawal", icon: "💸" },
  { href: "/referral", label: "Refer & Earn", icon: "👥" },
  { href: "/bonus", label: "Bonus", icon: "🎁" },
  { href: "/transactions", label: "History", icon: "📋" },
  { href: "/profile", label: "Profile", icon: "👤" },
];

interface Props {
  children: React.ReactNode;
  user?: { displayName: string; email: string; isActive: boolean };
}

export default function DashboardLayout({ children, user }: Props) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/login";
  }

  useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "var(--deep-black)" }}>
      {/* Mobile overlay */}
      <div
        className={`nav-overlay ${sidebarOpen ? "show" : ""}`}
        onClick={() => setSidebarOpen(false)}
      />

      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? "open" : ""}`}>
        <div style={{ padding: "24px 20px", borderBottom: "1px solid var(--border-color)" }}>
          <Link href="/dashboard" style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: 12 }}>
            <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: 36, height: 36, flexShrink: 0 }}>
              <defs>
                <linearGradient id="lg1" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#00d4aa" />
                  <stop offset="100%" stopColor="#0094ff" />
                </linearGradient>
                <linearGradient id="lg2" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#0094ff" />
                  <stop offset="100%" stopColor="#00ff88" />
                </linearGradient>
              </defs>
              <path d="M10 52 Q18 20 44 10" stroke="url(#lg1)" strokeWidth="5" strokeLinecap="round" fill="none" opacity="0.4" />
              <path d="M10 44 Q20 18 46 14" stroke="url(#lg1)" strokeWidth="5" strokeLinecap="round" fill="none" opacity="0.6" />
              <path d="M10 36 Q22 16 48 18" stroke="url(#lg1)" strokeWidth="5" strokeLinecap="round" fill="none" opacity="0.8" />
              <path d="M10 28 Q24 14 50 22" stroke="url(#lg2)" strokeWidth="5" strokeLinecap="round" fill="none" opacity="0.9" />
              <path d="M10 20 Q26 12 52 26" stroke="url(#lg2)" strokeWidth="5" strokeLinecap="round" fill="none" />
              <circle cx="10" cy="36" r="4" fill="url(#lg1)" />
            </svg>
            <div>
              <div style={{ color: "#00d4aa", fontFamily: "Syne, sans-serif", fontWeight: 700, fontSize: 14, letterSpacing: 1 }}>VESTED CAPITAL</div>
              <div style={{ color: "var(--text-muted)", fontSize: 11 }}>Investment Platform</div>
            </div>
          </Link>
        </div>

        {/* User info */}
        {user && (
          <div style={{ padding: "16px 20px", borderBottom: "1px solid var(--border-color)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{
                width: 38, height: 38, borderRadius: "50%",
                background: "linear-gradient(135deg,#00d4aa,#0094ff)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontFamily: "Syne", fontWeight: 700, color: "#020d0f", fontSize: 16, flexShrink: 0
              }}>
                {user.displayName[0]?.toUpperCase()}
              </div>
              <div style={{ overflow: "hidden" }}>
                <div style={{ color: "var(--text-primary)", fontWeight: 600, fontSize: 13, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {user.displayName}
                </div>
                <div style={{ color: "var(--text-muted)", fontSize: 11, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {user.email}
                </div>
              </div>
            </div>
            {user.isActive && (
              <div style={{ marginTop: 8 }}>
                <span className="badge badge-success" style={{ fontSize: 10 }}>● Active Investor</span>
              </div>
            )}
          </div>
        )}

        {/* Nav links */}
        <nav style={{ padding: "12px 12px", flex: 1 }}>
          {NAV_LINKS.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                style={{
                  display: "flex", alignItems: "center", gap: 12, padding: "11px 12px",
                  borderRadius: 10, marginBottom: 2, textDecoration: "none",
                  background: active ? "rgba(0,212,170,0.12)" : "transparent",
                  color: active ? "#00d4aa" : "var(--text-secondary)",
                  fontWeight: active ? 600 : 400, fontSize: 14,
                  transition: "all 0.15s",
                  borderLeft: active ? "3px solid #00d4aa" : "3px solid transparent",
                }}
              >
                <span style={{ fontSize: 16 }}>{link.icon}</span>
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div style={{ padding: "12px 12px", borderTop: "1px solid var(--border-color)" }}>
          <button
            onClick={handleLogout}
            style={{
              display: "flex", alignItems: "center", gap: 12, padding: "11px 12px",
              borderRadius: 10, width: "100%", background: "transparent",
              border: "none", color: "#ff4757", cursor: "pointer", fontSize: 14, fontWeight: 600
            }}
          >
            <span>🚪</span> Logout
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div style={{ flex: 1, marginLeft: 260, minHeight: "100vh", display: "flex", flexDirection: "column" }}>
        {/* Top bar (mobile) */}
        <header style={{
          position: "sticky", top: 0, zIndex: 50,
          background: "rgba(2,13,15,0.95)", backdropFilter: "blur(12px)",
          borderBottom: "1px solid var(--border-color)",
          padding: "12px 20px", display: "flex", alignItems: "center",
          justifyContent: "space-between"
        }}>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            style={{
              display: "none", background: "none", border: "none",
              color: "var(--teal-prime)", fontSize: 22, cursor: "pointer"
            }}
            className="mobile-menu-btn"
          >
            ☰
          </button>
          <div style={{ color: "var(--text-muted)", fontSize: 13 }}>
            {NAV_LINKS.find((l) => l.href === pathname)?.label || "Dashboard"}
          </div>
          <div style={{ color: "var(--text-muted)", fontSize: 12 }}>
            {new Date().toLocaleDateString("en-NG", { weekday: "short", day: "numeric", month: "short", year: "numeric" })}
          </div>
        </header>

        <main style={{ flex: 1, padding: "24px 20px" }}>
          {children}
        </main>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .mobile-menu-btn { display: flex !important; }
          div[style*="margin-left: 260px"] { margin-left: 0 !important; }
        }
      `}</style>
    </div>
  );
}

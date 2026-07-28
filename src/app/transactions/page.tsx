"use client";
import { useState, useEffect, useCallback } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { formatNaira } from "@/lib/plans";

interface Tx {
  id: string; type: string; amount: string; status: string;
  description: string; reference: string; createdAt: string;
}

const TX_ICONS: Record<string, string> = {
  deposit: "💳", withdrawal: "💸", earning: "📈", referral_bonus: "👥", bonus: "🎁",
};

export default function TransactionsPage() {
  const [user, setUser] = useState<{ displayName: string; email: string; isActive: boolean } | null>(null);
  const [txs, setTxs] = useState<Tx[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({ type: "all", status: "all", period: "all", search: "" });
  const [loading, setLoading] = useState(true);

  const loadTxs = useCallback(async (p = 1) => {
    setLoading(true);
    const params = new URLSearchParams({
      type: filters.type, status: filters.status,
      period: filters.period, search: filters.search, page: p.toString(),
    });
    const res = await fetch(`/api/transactions?${params}`);
    if (res.ok) {
      const d = await res.json();
      setTxs(d.transactions);
      setTotal(d.total);
      setTotalPages(d.totalPages);
      setPage(p);
    }
    setLoading(false);
  }, [filters]);

  useEffect(() => {
    async function init() {
      const meRes = await fetch("/api/auth/me");
      if (!meRes.ok) { window.location.href = "/login"; return; }
      setUser(await meRes.json());
      await loadTxs(1);
    }
    init();
  }, [loadTxs]);

  function exportCSV() {
    const header = "Date,Type,Amount,Description,Status,Reference\n";
    const rows = txs.map((t) =>
      `"${new Date(t.createdAt).toLocaleString()}","${t.type}","${t.amount}","${t.description}","${t.status}","${t.reference}"`
    ).join("\n");
    const blob = new Blob([header + rows], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "vested_transactions.csv";
    a.click();
  }

  return (
    <DashboardLayout user={user || undefined}>
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 28, flexWrap: "wrap", gap: 12 }}>
          <div>
            <h1 style={{ fontFamily: "Syne", fontSize: 26, fontWeight: 700, marginBottom: 4 }}>Transaction History</h1>
            <p style={{ color: "var(--text-muted)", fontSize: 14 }}>{total} total transactions</p>
          </div>
          <button onClick={exportCSV} className="btn-secondary" style={{ padding: "10px 20px", fontSize: 14 }}>
            📥 Export CSV
          </button>
        </div>

        {/* Filters */}
        <div className="vc-card" style={{ padding: 20, marginBottom: 20 }}>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "flex-end" }}>
            <div style={{ flex: "1 1 160px" }}>
              <label style={{ display: "block", color: "var(--text-muted)", fontSize: 12, marginBottom: 4 }}>Type</label>
              <select className="vc-input" style={{ padding: "8px 12px" }} value={filters.type}
                onChange={(e) => setFilters({ ...filters, type: e.target.value })}>
                <option value="all">All Types</option>
                <option value="deposit">Deposits</option>
                <option value="withdrawal">Withdrawals</option>
                <option value="earning">Earnings</option>
                <option value="referral_bonus">Referral Bonus</option>
                <option value="bonus">Bonus</option>
              </select>
            </div>
            <div style={{ flex: "1 1 140px" }}>
              <label style={{ display: "block", color: "var(--text-muted)", fontSize: 12, marginBottom: 4 }}>Status</label>
              <select className="vc-input" style={{ padding: "8px 12px" }} value={filters.status}
                onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
                <option value="all">All Status</option>
                <option value="completed">Completed</option>
                <option value="pending">Pending</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
            <div style={{ flex: "1 1 140px" }}>
              <label style={{ display: "block", color: "var(--text-muted)", fontSize: 12, marginBottom: 4 }}>Period</label>
              <select className="vc-input" style={{ padding: "8px 12px" }} value={filters.period}
                onChange={(e) => setFilters({ ...filters, period: e.target.value })}>
                <option value="all">All Time</option>
                <option value="week">This Week</option>
                <option value="month">This Month</option>
                <option value="year">This Year</option>
              </select>
            </div>
            <div style={{ flex: "2 1 200px" }}>
              <label style={{ display: "block", color: "var(--text-muted)", fontSize: 12, marginBottom: 4 }}>Search</label>
              <input className="vc-input" style={{ padding: "8px 12px" }} placeholder="Search by amount or reference..."
                value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })} />
            </div>
            <button className="btn-primary" onClick={() => loadTxs(1)} style={{ padding: "10px 20px", fontSize: 14, flexShrink: 0 }}>
              Search
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="vc-card" style={{ padding: 0, overflow: "hidden" }}>
          {loading ? (
            <div style={{ padding: 48, textAlign: "center", color: "var(--text-muted)" }}>Loading transactions...</div>
          ) : txs.length === 0 ? (
            <div style={{ padding: 48, textAlign: "center" }}>
              <div style={{ fontSize: 48, marginBottom: 16 }}>📋</div>
              <p style={{ color: "var(--text-muted)" }}>No transactions found</p>
            </div>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table className="vc-table">
                <thead>
                  <tr>
                    <th>Date</th><th>Type</th><th>Amount</th><th>Description</th>
                    <th>Status</th><th>Reference</th>
                  </tr>
                </thead>
                <tbody>
                  {txs.map((tx) => (
                    <tr key={tx.id}>
                      <td style={{ fontSize: 12, color: "var(--text-muted)", whiteSpace: "nowrap" }}>
                        {new Date(tx.createdAt).toLocaleDateString()}<br />
                        <span style={{ fontSize: 10 }}>{new Date(tx.createdAt).toLocaleTimeString()}</span>
                      </td>
                      <td>
                        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                          <span>{TX_ICONS[tx.type] || "💼"}</span>
                          <span style={{ textTransform: "capitalize", fontSize: 13 }}>{tx.type.replace(/_/g, " ")}</span>
                        </div>
                      </td>
                      <td style={{ fontWeight: 700, color: tx.type === "withdrawal" ? "#ff4757" : "#00ff88", whiteSpace: "nowrap" }}>
                        {tx.type === "withdrawal" ? "−" : "+"}{formatNaira(tx.amount)}
                      </td>
                      <td style={{ color: "var(--text-muted)", fontSize: 13, maxWidth: 200 }}>{tx.description}</td>
                      <td>
                        <span className={`badge ${tx.status === "completed" ? "badge-success" : tx.status === "pending" ? "badge-pending" : "badge-danger"}`}>
                          {tx.status}
                        </span>
                      </td>
                      <td style={{ fontSize: 11, color: "var(--text-muted)", fontFamily: "monospace" }}>{tx.reference}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div style={{ padding: "16px 20px", borderTop: "1px solid var(--border-color)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ color: "var(--text-muted)", fontSize: 13 }}>Page {page} of {totalPages}</div>
              <div style={{ display: "flex", gap: 8 }}>
                <button className="btn-secondary" disabled={page === 1} onClick={() => loadTxs(page - 1)} style={{ padding: "8px 16px", fontSize: 13 }}>← Prev</button>
                <button className="btn-secondary" disabled={page === totalPages} onClick={() => loadTxs(page + 1)} style={{ padding: "8px 16px", fontSize: 13 }}>Next →</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

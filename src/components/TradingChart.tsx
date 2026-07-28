"use client";
import { useEffect, useState } from "react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

interface Props {
  active: boolean;
}

function generateChartData() {
  const data = [];
  let value = 10000;
  const now = Date.now();
  for (let i = 24; i >= 0; i--) {
    value += (Math.random() - 0.3) * 400;
    if (value < 9000) value = 9000;
    data.push({
      time: new Date(now - i * 60 * 60 * 1000).toLocaleTimeString("en-NG", { hour: "2-digit", minute: "2-digit" }),
      value: Math.round(value),
    });
  }
  return data;
}

export default function TradingChart({ active }: Props) {
  const [data, setData] = useState(generateChartData());

  useEffect(() => {
    if (!active) return;
    const interval = setInterval(() => {
      setData((prev) => {
        const last = prev[prev.length - 1];
        const newVal = Math.max(9000, last.value + (Math.random() - 0.3) * 300);
        const newPoint = {
          time: new Date().toLocaleTimeString("en-NG", { hour: "2-digit", minute: "2-digit" }),
          value: Math.round(newVal),
        };
        return [...prev.slice(-23), newPoint];
      });
    }, 3000);
    return () => clearInterval(interval);
  }, [active]);

  const current = data[data.length - 1]?.value || 0;
  const start = data[0]?.value || 0;
  const pct = (((current - start) / start) * 100).toFixed(2);
  const positive = current >= start;

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12, flexWrap: "wrap", gap: 8 }}>
        <div>
          <div style={{ color: "var(--text-muted)", fontSize: 12 }}>Portfolio Value</div>
          <div style={{ fontFamily: "Syne", fontWeight: 700, fontSize: 22 }}>₦{current.toLocaleString()}</div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div className={positive ? "badge badge-success" : "badge badge-danger"} style={{ fontSize: 13 }}>
            {positive ? "▲" : "▼"} {pct}%
          </div>
          <div style={{ color: "var(--text-muted)", fontSize: 11, marginTop: 4 }}>Last 24 hrs</div>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={200}>
        <LineChart data={data}>
          <defs>
            <linearGradient id="chartGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#00d4aa" />
              <stop offset="100%" stopColor="#0094ff" />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,212,170,0.08)" />
          <XAxis dataKey="time" tick={{ fill: "#506a6f", fontSize: 10 }} tickLine={false} axisLine={false} interval={4} />
          <YAxis tick={{ fill: "#506a6f", fontSize: 10 }} tickLine={false} axisLine={false} tickFormatter={(v) => `₦${(v / 1000).toFixed(0)}k`} />
          <Tooltip
            contentStyle={{ background: "#071e24", border: "1px solid rgba(0,212,170,0.2)", borderRadius: 8, color: "#e8f4f7" }}
            formatter={(v) => [`₦${Number(v).toLocaleString()}`, "Value"]}
          />
          <Line type="monotone" dataKey="value" stroke="url(#chartGrad)" strokeWidth={2.5} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

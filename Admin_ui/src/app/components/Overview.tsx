import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { MessageSquare, Brain, Cpu, Database, TrendingUp, AlertCircle, CheckCircle, Clock } from "lucide-react";

const requestData = [
  { time: "00:00", requests: 12, errors: 1 },
  { time: "02:00", requests: 8, errors: 0 },
  { time: "04:00", requests: 5, errors: 0 },
  { time: "06:00", requests: 15, errors: 2 },
  { time: "08:00", requests: 42, errors: 3 },
  { time: "10:00", requests: 78, errors: 4 },
  { time: "12:00", requests: 95, errors: 6 },
  { time: "14:00", requests: 102, errors: 5 },
  { time: "16:00", requests: 88, errors: 3 },
  { time: "18:00", requests: 73, errors: 2 },
  { time: "20:00", requests: 54, errors: 1 },
  { time: "22:00", requests: 31, errors: 1 },
];

const latencyData = [
  { route: "chat", p50: 180, p95: 620, p99: 1100 },
  { route: "memory", p50: 45, p95: 120, p99: 210 },
  { route: "mongo", p50: 95, p95: 280, p99: 520 },
  { route: "catalog", p50: 60, p95: 150, p99: 290 },
  { route: "document", p50: 320, p95: 890, p99: 2100 },
];

const systemChecks = [
  { name: "FastAPI", status: "ok", latency: "2ms" },
  { name: "PostgreSQL", status: "ok", latency: "4ms" },
  { name: "MongoDB (catalog)", status: "ok", latency: "6ms" },
  { name: "MongoDB (requests)", status: "ok", latency: "5ms" },
  { name: "Ollama LLM", status: "ok", latency: "120ms" },
  { name: "Redis Broker", status: "degraded", latency: "38ms" },
  { name: "Memory Worker", status: "ok", latency: "—" },
  { name: "Document Worker", status: "ok", latency: "—" },
];

const recentActivity = [
  { id: "conv_8fa2", user: "ada.lovelace", route: "chat", duration: "312ms", time: "just now", status: "ok" },
  { id: "conv_7bc1", user: "grace.hopper", route: "mongo", duration: "188ms", time: "1m ago", status: "ok" },
  { id: "conv_6de9", user: "alan.turing", route: "document", duration: "2.1s", time: "2m ago", status: "ok" },
  { id: "conv_5ef3", user: "guest_4812", route: "chat", duration: "—", time: "3m ago", status: "error" },
  { id: "conv_4cd8", user: "ada.lovelace", route: "catalog", duration: "78ms", time: "5m ago", status: "ok" },
  { id: "conv_3ab7", user: "grace.hopper", route: "memory", duration: "44ms", time: "7m ago", status: "ok" },
];

function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  color,
}: {
  icon: React.ComponentType<{ size?: number; color?: string }>;
  label: string;
  value: string;
  sub: string;
  color: string;
}) {
  return (
    <div
      style={{
        background: "var(--card)",
        border: "1px solid var(--border)",
        borderRadius: 8,
        padding: "18px 20px",
        display: "flex",
        gap: 14,
        alignItems: "flex-start",
      }}
    >
      <div
        style={{
          width: 36,
          height: 36,
          borderRadius: 8,
          background: `${color}18`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        <Icon size={17} color={color} />
      </div>
      <div>
        <div style={{ fontSize: 11, color: "var(--muted-foreground)", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 4 }}>
          {label}
        </div>
        <div style={{ fontSize: 22, fontWeight: 600, color: "var(--foreground)", lineHeight: 1 }}>{value}</div>
        <div style={{ fontSize: 11, color: "var(--muted-foreground)", marginTop: 4, fontFamily: "'JetBrains Mono', monospace" }}>{sub}</div>
      </div>
    </div>
  );
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload?.length) {
    return (
      <div style={{ background: "#1a1d24", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 6, padding: "8px 12px", fontSize: 12 }}>
        <div style={{ color: "#94a3b8", marginBottom: 4 }}>{label}</div>
        {payload.map((p: any) => (
          <div key={p.dataKey} style={{ color: p.color }}>
            {p.name}: <span style={{ fontFamily: "'JetBrains Mono', monospace" }}>{p.value}</span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

export function Overview() {
  return (
    <div style={{ padding: "24px", display: "flex", flexDirection: "column", gap: 20 }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <h1 style={{ color: "var(--foreground)", margin: 0 }}>System Overview</h1>
          <p style={{ color: "var(--muted-foreground)", margin: "4px 0 0", fontSize: 13 }}>
            Real-time metrics · Last updated just now
          </p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          {["1h", "6h", "24h", "7d"].map((t, i) => (
            <button
              key={t}
              style={{
                padding: "4px 10px",
                borderRadius: 4,
                border: "1px solid var(--border)",
                background: i === 2 ? "rgba(59,130,246,0.15)" : "transparent",
                color: i === 2 ? "#60a5fa" : "var(--muted-foreground)",
                fontSize: 12,
                cursor: "pointer",
                fontFamily: "'JetBrains Mono', monospace",
              }}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Stat Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 }}>
        <StatCard icon={MessageSquare} label="Conversations (24h)" value="1,284" sub="+12% from yesterday" color="#3b82f6" />
        <StatCard icon={Brain} label="Memory Records" value="48,391" sub="across 24 users" color="#8b5cf6" />
        <StatCard icon={Cpu} label="Worker Jobs (24h)" value="342" sub="8 in queue now" color="#10b981" />
        <StatCard icon={Database} label="Mongo Queries (24h)" value="9,120" sub="avg 94ms latency" color="#f59e0b" />
      </div>

      {/* Charts Row */}
      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 14 }}>
        {/* Request volume chart */}
        <div style={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8, padding: "18px 20px" }}>
          <div style={{ fontSize: 12, color: "var(--muted-foreground)", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 14 }}>
            Request Volume — 24h
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={requestData}>
              <defs>
                <linearGradient id="reqGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="errGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="rgba(255,255,255,0.04)" strokeDasharray="3 3" />
              <XAxis dataKey="time" tick={{ fill: "#475569", fontSize: 10, fontFamily: "JetBrains Mono" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#475569", fontSize: 10, fontFamily: "JetBrains Mono" }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="requests" stroke="#3b82f6" strokeWidth={1.5} fill="url(#reqGrad)" name="requests" />
              <Area type="monotone" dataKey="errors" stroke="#ef4444" strokeWidth={1.5} fill="url(#errGrad)" name="errors" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Latency chart */}
        <div style={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8, padding: "18px 20px" }}>
          <div style={{ fontSize: 12, color: "var(--muted-foreground)", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 14 }}>
            Latency by Route (ms)
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={latencyData} layout="vertical" barSize={6}>
              <CartesianGrid stroke="rgba(255,255,255,0.04)" strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" tick={{ fill: "#475569", fontSize: 10, fontFamily: "JetBrains Mono" }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="route" tick={{ fill: "#64748b", fontSize: 11, fontFamily: "JetBrains Mono" }} axisLine={false} tickLine={false} width={55} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="p50" fill="#3b82f6" radius={2} name="p50" />
              <Bar dataKey="p95" fill="#8b5cf6" radius={2} name="p95" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bottom Row */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
        {/* System Health */}
        <div style={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8, padding: "18px 20px" }}>
          <div style={{ fontSize: 12, color: "var(--muted-foreground)", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 14 }}>
            Component Health
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {systemChecks.map((c) => (
              <div key={c.name} style={{ display: "flex", alignItems: "center", gap: 10, padding: "6px 0", borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                {c.status === "ok" ? (
                  <CheckCircle size={13} color="#10b981" />
                ) : (
                  <AlertCircle size={13} color="#f59e0b" />
                )}
                <span style={{ flex: 1, fontSize: 13, color: "var(--foreground)" }}>{c.name}</span>
                <span
                  style={{
                    fontSize: 11,
                    fontFamily: "'JetBrains Mono', monospace",
                    color: c.status === "ok" ? "#475569" : "#f59e0b",
                    background: c.status === "degraded" ? "rgba(245,158,11,0.1)" : "transparent",
                    padding: c.status === "degraded" ? "2px 6px" : 0,
                    borderRadius: 3,
                  }}
                >
                  {c.status === "degraded" ? "degraded" : c.latency}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div style={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8, padding: "18px 20px" }}>
          <div style={{ fontSize: 12, color: "var(--muted-foreground)", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 14 }}>
            Recent Activity
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {recentActivity.map((a) => (
              <div key={a.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "6px 0", borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                <div
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: "50%",
                    background: a.status === "ok" ? "#10b981" : "#ef4444",
                    flexShrink: 0,
                  }}
                />
                <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: "#60a5fa", minWidth: 80 }}>{a.id}</span>
                <span style={{ fontSize: 12, color: "var(--muted-foreground)", flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{a.user}</span>
                <span
                  style={{
                    fontSize: 10,
                    fontFamily: "'JetBrains Mono', monospace",
                    color: a.route === "chat" ? "#60a5fa" : a.route === "mongo" ? "#f59e0b" : a.route === "document" ? "#8b5cf6" : "#10b981",
                    background: "rgba(255,255,255,0.04)",
                    padding: "2px 6px",
                    borderRadius: 3,
                    minWidth: 60,
                    textAlign: "center",
                  }}
                >
                  {a.route}
                </span>
                <span style={{ fontSize: 11, fontFamily: "'JetBrains Mono', monospace", color: "#475569", minWidth: 50, textAlign: "right" }}>{a.time}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

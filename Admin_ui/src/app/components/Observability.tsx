import { useState } from "react";
import { Activity, Search, ChevronRight } from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const latencyTrend = [
  { t: "10:40", chat: 290, mongo: 110, catalog: 72, document: 480 },
  { t: "10:42", chat: 310, mongo: 95, catalog: 65, document: 520 },
  { t: "10:44", chat: 275, mongo: 88, catalog: 78, document: 440 },
  { t: "10:46", chat: 340, mongo: 120, catalog: 81, document: 610 },
  { t: "10:48", chat: 280, mongo: 100, catalog: 70, document: 390 },
  { t: "10:50", chat: 295, mongo: 92, catalog: 66, document: 420 },
  { t: "10:52", chat: 312, mongo: 88, catalog: 78, document: 515 },
];

const requestLog = [
  { id: "req_9fa1", method: "POST", path: "/chat", status: 200, user: "ada.lovelace", duration: "312ms", ts: "10:52:04", traceId: "trace_a1b2c3" },
  { id: "req_8ef2", method: "GET", path: "/memories/grace.hopper", status: 200, user: "grace.hopper", duration: "48ms", ts: "10:51:58", traceId: "trace_d4e5f6" },
  { id: "req_7de3", method: "POST", path: "/chat", status: 200, user: "alan.turing", duration: "189ms", ts: "10:51:44", traceId: "trace_g7h8i9" },
  { id: "req_6cd4", method: "DELETE", path: "/conversations/guest_4812/conv_5ef3b2", status: 200, user: "admin", duration: "32ms", ts: "10:51:30", traceId: "trace_j1k2l3" },
  { id: "req_5bc5", method: "POST", path: "/chat", status: 500, user: "guest_4812", duration: "—", ts: "10:11:05", traceId: "trace_m4n5o6" },
  { id: "req_4ab6", method: "GET", path: "/debug/status", status: 200, user: "admin", duration: "12ms", ts: "10:10:42", traceId: "trace_p7q8r9" },
  { id: "req_3za7", method: "POST", path: "/conversations", status: 200, user: "linus.torvalds", duration: "55ms", ts: "10:09:18", traceId: "trace_s1t2u3" },
  { id: "req_2yz8", method: "GET", path: "/history/ada.lovelace/conv_8fa2c1", status: 200, user: "ada.lovelace", duration: "61ms", ts: "10:08:44", traceId: "trace_v4w5x6" },
  { id: "req_1xy9", method: "GET", path: "/stats/grace.hopper", status: 200, user: "grace.hopper", duration: "29ms", ts: "10:07:30", traceId: "trace_y7z8a9" },
  { id: "req_0ww0", method: "POST", path: "/chat", status: 429, user: "guest_4812", duration: "4ms", ts: "10:06:11", traceId: "trace_b1c2d3" },
];

const methodColors: Record<string, string> = {
  GET: "#10b981",
  POST: "#60a5fa",
  DELETE: "#ef4444",
  PUT: "#f59e0b",
};

const statusColor = (s: number) => {
  if (s >= 500) return "#ef4444";
  if (s >= 400) return "#f59e0b";
  return "#10b981";
};

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload?.length) {
    return (
      <div style={{ background: "#1a1d24", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 6, padding: "8px 12px", fontSize: 12 }}>
        <div style={{ color: "#94a3b8", marginBottom: 4 }}>{label}</div>
        {payload.map((p: any) => (
          <div key={p.dataKey} style={{ color: p.color }}>
            {p.name}: <span style={{ fontFamily: "'JetBrains Mono', monospace" }}>{p.value}ms</span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

export function Observability() {
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<string | null>(null);

  const filtered = requestLog.filter((r) => r.path.includes(search) || r.user.includes(search) || r.id.includes(search));
  const selectedReq = requestLog.find((r) => r.id === selected);

  return (
    <div style={{ display: "flex", height: "100%", overflow: "hidden" }}>
      <div style={{ flex: 1, padding: "24px", display: "flex", flexDirection: "column", gap: 20, overflow: "auto" }}>
        <div>
          <h1 style={{ color: "var(--foreground)", margin: 0 }}>Observability</h1>
          <p style={{ color: "var(--muted-foreground)", margin: "4px 0 0", fontSize: 13 }}>
            Request traces, latency trends, and log buffer
          </p>
        </div>

        {/* Latency chart */}
        <div style={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8, padding: "18px 20px" }}>
          <div style={{ fontSize: 12, color: "var(--muted-foreground)", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 14 }}>
            Route Latency — last 12 minutes (ms)
          </div>
          <div style={{ display: "flex", gap: 16, marginBottom: 12 }}>
            {[
              { label: "chat", color: "#60a5fa" },
              { label: "mongo", color: "#f59e0b" },
              { label: "catalog", color: "#10b981" },
              { label: "document", color: "#8b5cf6" },
            ].map((l) => (
              <div key={l.label} style={{ display: "flex", alignItems: "center", gap: 5 }}>
                <div style={{ width: 20, height: 2, background: l.color, borderRadius: 1 }} />
                <span style={{ fontSize: 11, color: "var(--muted-foreground)", fontFamily: "'JetBrains Mono', monospace" }}>{l.label}</span>
              </div>
            ))}
          </div>
          <ResponsiveContainer width="100%" height={160}>
            <LineChart data={latencyTrend}>
              <CartesianGrid stroke="rgba(255,255,255,0.04)" strokeDasharray="3 3" />
              <XAxis dataKey="t" tick={{ fill: "#475569", fontSize: 10, fontFamily: "JetBrains Mono" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#475569", fontSize: 10, fontFamily: "JetBrains Mono" }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="chat" stroke="#60a5fa" strokeWidth={1.5} dot={false} name="chat" />
              <Line type="monotone" dataKey="mongo" stroke="#f59e0b" strokeWidth={1.5} dot={false} name="mongo" />
              <Line type="monotone" dataKey="catalog" stroke="#10b981" strokeWidth={1.5} dot={false} name="catalog" />
              <Line type="monotone" dataKey="document" stroke="#8b5cf6" strokeWidth={1.5} dot={false} name="document" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Request log */}
        <div style={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8, overflow: "hidden", flex: 1, display: "flex", flexDirection: "column" }}>
          <div style={{ padding: "12px 16px", borderBottom: "1px solid var(--border)", display: "flex", gap: 10, alignItems: "center" }}>
            <span style={{ fontSize: 12, color: "var(--muted-foreground)", fontWeight: 500 }}>Request Log</span>
            <div style={{ position: "relative", marginLeft: "auto" }}>
              <Search size={12} style={{ position: "absolute", left: 8, top: "50%", transform: "translateY(-50%)", color: "#475569" }} />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter…"
                style={{ padding: "5px 8px 5px 26px", background: "var(--input-background)", border: "1px solid var(--border)", borderRadius: 4, color: "var(--foreground)", fontSize: 12, outline: "none", width: 200 }}
              />
            </div>
          </div>

          <div
            style={{
              padding: "7px 16px",
              borderBottom: "1px solid var(--border)",
              display: "grid",
              gridTemplateColumns: "70px 55px 1fr 60px 100px 80px 70px",
              gap: 10,
              fontSize: 10,
              color: "#475569",
              textTransform: "uppercase",
              letterSpacing: "0.07em",
              fontFamily: "'JetBrains Mono', monospace",
            }}
          >
            <span>Req ID</span>
            <span>Method</span>
            <span>Path</span>
            <span>Status</span>
            <span>User</span>
            <span>Duration</span>
            <span>Time</span>
          </div>

          <div style={{ flex: 1, overflowY: "auto" }}>
            {filtered.map((r) => (
              <div
                key={r.id}
                onClick={() => setSelected(r.id === selected ? null : r.id)}
                style={{
                  padding: "9px 16px",
                  borderBottom: "1px solid rgba(255,255,255,0.03)",
                  display: "grid",
                  gridTemplateColumns: "70px 55px 1fr 60px 100px 80px 70px",
                  gap: 10,
                  alignItems: "center",
                  cursor: "pointer",
                  background: selected === r.id ? "rgba(59,130,246,0.07)" : r.status >= 500 ? "rgba(239,68,68,0.03)" : "transparent",
                }}
              >
                <span style={{ fontSize: 10, fontFamily: "'JetBrains Mono', monospace", color: "#60a5fa" }}>{r.id}</span>
                <span
                  style={{
                    fontSize: 10,
                    fontFamily: "'JetBrains Mono', monospace",
                    color: methodColors[r.method] ?? "#94a3b8",
                    background: `${methodColors[r.method] ?? "#94a3b8"}18`,
                    padding: "2px 6px",
                    borderRadius: 3,
                    display: "inline-block",
                  }}
                >
                  {r.method}
                </span>
                <span style={{ fontSize: 12, color: "var(--foreground)", fontFamily: "'JetBrains Mono', monospace", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{r.path}</span>
                <span style={{ fontSize: 12, fontFamily: "'JetBrains Mono', monospace", color: statusColor(r.status), fontWeight: 500 }}>{r.status}</span>
                <span style={{ fontSize: 11, color: "var(--muted-foreground)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{r.user}</span>
                <span style={{ fontSize: 11, fontFamily: "'JetBrains Mono', monospace", color: "#475569" }}>{r.duration}</span>
                <span style={{ fontSize: 11, fontFamily: "'JetBrains Mono', monospace", color: "#334155" }}>{r.ts}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Trace detail panel */}
      {selectedReq && (
        <div style={{ width: 260, borderLeft: "1px solid var(--border)", padding: "20px", overflowY: "auto", display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ fontSize: 13, fontWeight: 500, color: "var(--foreground)" }}>Request Detail</div>
          {[
            { label: "Request ID", value: selectedReq.id },
            { label: "Trace ID", value: selectedReq.traceId },
            { label: "Method", value: selectedReq.method },
            { label: "Path", value: selectedReq.path },
            { label: "Status", value: String(selectedReq.status) },
            { label: "User", value: selectedReq.user },
            { label: "Duration", value: selectedReq.duration },
            { label: "Timestamp", value: selectedReq.ts },
          ].map((f) => (
            <div key={f.label}>
              <div style={{ fontSize: 10, color: "#475569", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 3 }}>{f.label}</div>
              <div style={{ fontSize: 12, color: f.label === "Status" ? statusColor(selectedReq.status) : "var(--foreground)", fontFamily: "'JetBrains Mono', monospace", wordBreak: "break-all" }}>{f.value}</div>
            </div>
          ))}

          <div style={{ marginTop: 8 }}>
            <div style={{ fontSize: 10, color: "#475569", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 8 }}>Graph Nodes (simulated)</div>
            {["resolve_identity", "build_scope", "retrieve_memory", "command_router", "chat_node"].map((node, i) => (
              <div key={node} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#10b981" }} />
                <span style={{ fontSize: 11, fontFamily: "'JetBrains Mono', monospace", color: "var(--muted-foreground)" }}>{node}</span>
                <span style={{ marginLeft: "auto", fontSize: 10, fontFamily: "'JetBrains Mono', monospace", color: "#334155" }}>{[12, 18, 45, 8, 220][i]}ms</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

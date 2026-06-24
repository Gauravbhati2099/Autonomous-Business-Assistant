import { useState } from "react";
import { Cpu, Play, Square, RefreshCw, CheckCircle, AlertCircle, Clock, Loader } from "lucide-react";

const workers = [
  { id: "memory-worker-1", type: "Memory Worker", status: "running", jobs: 1240, failed: 3, uptime: "14h 22m", pid: 18421 },
  { id: "document-worker-1", type: "Document Worker", status: "running", jobs: 342, failed: 8, uptime: "14h 22m", pid: 18422 },
  { id: "memory-worker-2", type: "Memory Worker", status: "idle", jobs: 880, failed: 1, uptime: "14h 22m", pid: 18423 },
];

const jobs = [
  { id: "job_a1b2", type: "memory_extraction", worker: "memory-worker-1", status: "processing", user: "ada.lovelace", started: "10:52:04", elapsed: "1.2s", payload: '{ "conv_id": "conv_8fa2c1", "turns": 3 }' },
  { id: "job_c3d4", type: "document_generate", worker: "document-worker-1", status: "processing", user: "grace.hopper", started: "10:51:55", elapsed: "9.1s", payload: '{ "type": "cert_employment", "doc_id": "DOC-2026-0614" }' },
  { id: "job_e5f6", type: "memory_audit", worker: "memory-worker-2", status: "queued", user: "system", started: "—", elapsed: "—", payload: '{ "namespace": "all", "max_age_days": 30 }' },
  { id: "job_g7h8", type: "memory_extraction", worker: "memory-worker-1", status: "queued", user: "alan.turing", started: "—", elapsed: "—", payload: '{ "conv_id": "conv_6de9a3", "turns": 2 }' },
  { id: "job_i9j0", type: "document_send", worker: "document-worker-1", status: "completed", user: "tim.berners-lee", started: "10:48:11", elapsed: "2.3s", payload: '{ "doc_id": "DOC-2026-0598", "channel": "email" }' },
  { id: "job_k1l2", type: "memory_cleanup", worker: "memory-worker-2", status: "completed", user: "system", started: "10:45:00", elapsed: "0.8s", payload: '{ "user_id": "linus.torvalds", "expired": 4 }' },
  { id: "job_m3n4", type: "document_generate", worker: "document-worker-1", status: "failed", user: "guest_4812", started: "10:41:22", elapsed: "—", payload: '{ "type": "cert_employment", "reason": "access_denied" }' },
  { id: "job_o5p6", type: "memory_dedupe", worker: "memory-worker-1", status: "completed", user: "grace.hopper", started: "10:38:00", elapsed: "1.4s", payload: '{ "duplicates_removed": 2 }' },
];

const statusConfig: Record<string, { color: string; bg: string; icon: React.ReactNode }> = {
  processing: { color: "#60a5fa", bg: "rgba(96,165,250,0.12)", icon: <Loader size={11} /> },
  queued: { color: "#f59e0b", bg: "rgba(245,158,11,0.12)", icon: <Clock size={11} /> },
  completed: { color: "#10b981", bg: "rgba(16,185,129,0.12)", icon: <CheckCircle size={11} /> },
  failed: { color: "#ef4444", bg: "rgba(239,68,68,0.12)", icon: <AlertCircle size={11} /> },
};

const workerStatusConfig: Record<string, { color: string; dot: string }> = {
  running: { color: "#10b981", dot: "#10b981" },
  idle: { color: "#f59e0b", dot: "#f59e0b" },
  stopped: { color: "#ef4444", dot: "#ef4444" },
};

export function WorkerQueue() {
  const [filter, setFilter] = useState("all");

  const filtered = jobs.filter((j) => filter === "all" || j.status === filter);

  return (
    <div style={{ padding: "24px", display: "flex", flexDirection: "column", gap: 20, height: "100%", overflow: "auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <h1 style={{ color: "var(--foreground)", margin: 0 }}>Worker Queue</h1>
          <p style={{ color: "var(--muted-foreground)", margin: "4px 0 0", fontSize: 13 }}>
            Background job processing · Memory & document workers
          </p>
        </div>
        <button
          style={{
            padding: "7px 14px",
            background: "rgba(59,130,246,0.1)",
            border: "1px solid rgba(59,130,246,0.3)",
            borderRadius: 5,
            color: "#60a5fa",
            fontSize: 12,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: 6,
          }}
        >
          <RefreshCw size={13} /> Refresh
        </button>
      </div>

      {/* Worker cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14 }}>
        {workers.map((w) => {
          const wc = workerStatusConfig[w.status];
          return (
            <div
              key={w.id}
              style={{
                background: "var(--card)",
                border: "1px solid var(--border)",
                borderRadius: 8,
                padding: "16px 18px",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <div style={{ width: 8, height: 8, borderRadius: "50%", background: wc.dot, boxShadow: w.status === "running" ? `0 0 6px ${wc.dot}` : "none" }} />
                  <span style={{ fontSize: 13, fontWeight: 500, color: "var(--foreground)" }}>{w.type}</span>
                </div>
                <div style={{ display: "flex", gap: 6 }}>
                  {w.status === "running" ? (
                    <button style={{ padding: "3px 8px", borderRadius: 3, border: "1px solid rgba(239,68,68,0.3)", background: "rgba(239,68,68,0.08)", color: "#ef4444", fontSize: 11, cursor: "pointer", display: "flex", alignItems: "center", gap: 4 }}>
                      <Square size={10} fill="#ef4444" /> Stop
                    </button>
                  ) : (
                    <button style={{ padding: "3px 8px", borderRadius: 3, border: "1px solid rgba(16,185,129,0.3)", background: "rgba(16,185,129,0.08)", color: "#10b981", fontSize: 11, cursor: "pointer", display: "flex", alignItems: "center", gap: 4 }}>
                      <Play size={10} fill="#10b981" /> Start
                    </button>
                  )}
                </div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                {[
                  { label: "PID", val: String(w.pid) },
                  { label: "Uptime", val: w.uptime },
                  { label: "Jobs done", val: String(w.jobs) },
                  { label: "Failed", val: String(w.failed) },
                ].map((f) => (
                  <div key={f.label}>
                    <div style={{ fontSize: 10, color: "#475569", textTransform: "uppercase", letterSpacing: "0.06em" }}>{f.label}</div>
                    <div style={{ fontSize: 13, fontFamily: "'JetBrains Mono', monospace", color: f.label === "Failed" && w.failed > 0 ? "#f59e0b" : "var(--foreground)", marginTop: 1 }}>{f.val}</div>
                  </div>
                ))}
              </div>
              <div style={{ marginTop: 10, fontSize: 10, color: "#334155", fontFamily: "'JetBrains Mono', monospace" }}>{w.id}</div>
            </div>
          );
        })}
      </div>

      {/* Job list */}
      <div style={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8, flex: 1, overflow: "hidden", display: "flex", flexDirection: "column" }}>
        {/* Filter tabs */}
        <div style={{ padding: "12px 16px", borderBottom: "1px solid var(--border)", display: "flex", gap: 6, alignItems: "center" }}>
          <span style={{ fontSize: 12, color: "var(--muted-foreground)", marginRight: 8 }}>Filter:</span>
          {["all", "processing", "queued", "completed", "failed"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              style={{
                padding: "3px 10px",
                borderRadius: 4,
                border: "1px solid var(--border)",
                fontSize: 11,
                cursor: "pointer",
                fontFamily: "'JetBrains Mono', monospace",
                background: filter === f ? "rgba(59,130,246,0.15)" : "transparent",
                color: filter === f ? "#60a5fa" : "var(--muted-foreground)",
              }}
            >
              {f}
            </button>
          ))}
          <span style={{ marginLeft: "auto", fontSize: 11, color: "#475569", fontFamily: "'JetBrains Mono', monospace" }}>
            {filtered.length} jobs
          </span>
        </div>

        {/* Table header */}
        <div
          style={{
            padding: "8px 16px",
            borderBottom: "1px solid var(--border)",
            display: "grid",
            gridTemplateColumns: "90px 140px 140px 90px 100px 80px 1fr",
            gap: 10,
            fontSize: 10,
            color: "#475569",
            textTransform: "uppercase",
            letterSpacing: "0.07em",
            fontFamily: "'JetBrains Mono', monospace",
          }}
        >
          <span>Job ID</span>
          <span>Type</span>
          <span>Worker</span>
          <span>Status</span>
          <span>User</span>
          <span>Elapsed</span>
          <span>Payload</span>
        </div>

        <div style={{ flex: 1, overflowY: "auto" }}>
          {filtered.map((j) => {
            const sc = statusConfig[j.status];
            return (
              <div
                key={j.id}
                style={{
                  padding: "10px 16px",
                  borderBottom: "1px solid rgba(255,255,255,0.03)",
                  display: "grid",
                  gridTemplateColumns: "90px 140px 140px 90px 100px 80px 1fr",
                  gap: 10,
                  alignItems: "center",
                }}
              >
                <span style={{ fontSize: 11, fontFamily: "'JetBrains Mono', monospace", color: "#60a5fa" }}>{j.id}</span>
                <span style={{ fontSize: 11, fontFamily: "'JetBrains Mono', monospace", color: "var(--muted-foreground)" }}>{j.type}</span>
                <span style={{ fontSize: 11, fontFamily: "'JetBrains Mono', monospace", color: "#475569", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{j.worker}</span>
                <span>
                  <span
                    style={{
                      fontSize: 10,
                      fontFamily: "'JetBrains Mono', monospace",
                      color: sc.color,
                      background: sc.bg,
                      padding: "2px 7px",
                      borderRadius: 3,
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 4,
                    }}
                  >
                    {sc.icon} {j.status}
                  </span>
                </span>
                <span style={{ fontSize: 11, color: "var(--muted-foreground)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{j.user}</span>
                <span style={{ fontSize: 11, fontFamily: "'JetBrains Mono', monospace", color: "#475569" }}>{j.elapsed}</span>
                <span style={{ fontSize: 11, fontFamily: "'JetBrains Mono', monospace", color: "#334155", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{j.payload}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

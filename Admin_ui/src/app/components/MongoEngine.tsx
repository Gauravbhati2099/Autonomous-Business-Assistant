import { useState } from "react";
import { Database, CheckCircle, AlertCircle, ShieldCheck, Search } from "lucide-react";

const queryLog = [
  { id: "qry_001", user: "ada.lovelace", collection: "sales_transactions", operation: "find", filter: '{"quarter":"Q2-2026"}', projection: '{"region":1,"amount":1}', resultCount: 1284, duration: "88ms", authorized: true, ts: "10:52:01" },
  { id: "qry_002", user: "alan.turing", collection: "item_library", operation: "find", filter: '{"category":"hardware"}', projection: '{"sku":1,"name":1,"price":1}', resultCount: 47, duration: "61ms", authorized: true, ts: "10:38:44" },
  { id: "qry_003", user: "grace.hopper", collection: "employee_records", operation: "find", filter: '{"employee_id":"GH-4812"}', projection: '{"name":1,"dept":1,"join_date":1}', resultCount: 1, duration: "44ms", authorized: true, ts: "10:22:19" },
  { id: "qry_004", user: "guest_4812", collection: "employee_records", operation: "find", filter: '{"department":"engineering"}', projection: null, resultCount: 0, duration: "—", authorized: false, ts: "10:11:05" },
  { id: "qry_005", user: "tim.berners-lee", collection: "item_library", operation: "find", filter: '{"sku":{"$gte":"SKU-100","$lte":"SKU-200"}}', projection: '{"sku":1,"name":1}', resultCount: 23, duration: "75ms", authorized: true, ts: "09:58:30" },
  { id: "qry_006", user: "ada.lovelace", collection: "sales_transactions", operation: "aggregate", filter: '{"quarter":"Q1-2026"}', projection: '{"region":1,"total":1}', resultCount: 1098, duration: "142ms", authorized: true, ts: "09:44:12" },
  { id: "qry_007", user: "linus.torvalds", collection: "document_requests", operation: "find", filter: '{"status":"queued"}', projection: '{"request_id":1,"user_id":1}', resultCount: 3, duration: "38ms", authorized: true, ts: "09:32:00" },
];

const collections = [
  { name: "sales_transactions", db: "catalog", docCount: 48210, avgDocSize: "1.2 KB", indexes: 4, authorized: ["ada.lovelace", "grace.hopper"] },
  { name: "item_library", db: "catalog", docCount: 9840, avgDocSize: "3.4 KB", indexes: 6, authorized: ["all"] },
  { name: "employee_records", db: "catalog", docCount: 320, avgDocSize: "2.1 KB", indexes: 3, authorized: ["grace.hopper", "hr.admin"] },
  { name: "document_requests", db: "requests", docCount: 1820, avgDocSize: "0.8 KB", indexes: 2, authorized: ["system", "linus.torvalds"] },
];

export function MongoEngine() {
  const [tab, setTab] = useState<"queries" | "collections">("queries");
  const [search, setSearch] = useState("");

  const filtered = queryLog.filter(
    (q) => q.collection.includes(search) || q.user.includes(search) || q.id.includes(search)
  );

  return (
    <div style={{ padding: "24px", display: "flex", flexDirection: "column", gap: 20, height: "100%", overflow: "auto" }}>
      <div>
        <h1 style={{ color: "var(--foreground)", margin: 0 }}>MongoDB Engine</h1>
        <p style={{ color: "var(--muted-foreground)", margin: "4px 0 0", fontSize: 13 }}>
          Query log, schema cache, safety analysis, and collection access control
        </p>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: 0, borderBottom: "1px solid var(--border)" }}>
        {[["queries", "Query Log"], ["collections", "Collections & Schema"]].map(([id, label]) => (
          <button
            key={id}
            onClick={() => setTab(id as "queries" | "collections")}
            style={{
              padding: "8px 16px",
              background: "transparent",
              border: "none",
              borderBottom: tab === id ? "2px solid #3b82f6" : "2px solid transparent",
              color: tab === id ? "#60a5fa" : "var(--muted-foreground)",
              fontSize: 13,
              cursor: "pointer",
              marginBottom: -1,
              fontWeight: tab === id ? 500 : 400,
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "queries" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {/* Stats row */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
            {[
              { label: "Total Queries (24h)", value: "9,120", color: "#60a5fa" },
              { label: "Authorized", value: "9,101", color: "#10b981" },
              { label: "Denied", value: "19", color: "#ef4444" },
              { label: "Avg Latency", value: "94ms", color: "#f59e0b" },
            ].map((s) => (
              <div key={s.label} style={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 7, padding: "14px 16px" }}>
                <div style={{ fontSize: 10, color: "var(--muted-foreground)", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 4 }}>{s.label}</div>
                <div style={{ fontSize: 20, fontWeight: 600, color: s.color, fontFamily: "'JetBrains Mono', monospace" }}>{s.value}</div>
              </div>
            ))}
          </div>

          {/* Search */}
          <div style={{ position: "relative", maxWidth: 320 }}>
            <Search size={13} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "#475569" }} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter queries…"
              style={{ width: "100%", padding: "7px 10px 7px 32px", background: "var(--input-background)", border: "1px solid var(--border)", borderRadius: 5, color: "var(--foreground)", fontSize: 12, outline: "none", boxSizing: "border-box" }}
            />
          </div>

          {/* Query log table */}
          <div style={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8, overflow: "hidden" }}>
            <div
              style={{
                padding: "8px 16px",
                borderBottom: "1px solid var(--border)",
                display: "grid",
                gridTemplateColumns: "75px 120px 140px 70px 1fr 1fr 70px 60px 65px",
                gap: 10,
                fontSize: 10,
                color: "#475569",
                textTransform: "uppercase",
                letterSpacing: "0.07em",
                fontFamily: "'JetBrains Mono', monospace",
              }}
            >
              <span>ID</span>
              <span>User</span>
              <span>Collection</span>
              <span>Op</span>
              <span>Filter</span>
              <span>Projection</span>
              <span>Results</span>
              <span>Duration</span>
              <span>Auth</span>
            </div>
            <div style={{ maxHeight: 380, overflowY: "auto" }}>
              {filtered.map((q) => (
                <div
                  key={q.id}
                  style={{
                    padding: "9px 16px",
                    borderBottom: "1px solid rgba(255,255,255,0.03)",
                    display: "grid",
                    gridTemplateColumns: "75px 120px 140px 70px 1fr 1fr 70px 60px 65px",
                    gap: 10,
                    alignItems: "center",
                    background: !q.authorized ? "rgba(239,68,68,0.04)" : "transparent",
                  }}
                >
                  <span style={{ fontSize: 10, fontFamily: "'JetBrains Mono', monospace", color: "#60a5fa" }}>{q.id}</span>
                  <span style={{ fontSize: 11, color: "var(--muted-foreground)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{q.user}</span>
                  <span style={{ fontSize: 11, fontFamily: "'JetBrains Mono', monospace", color: "#f59e0b", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{q.collection}</span>
                  <span
                    style={{
                      fontSize: 10,
                      fontFamily: "'JetBrains Mono', monospace",
                      color: q.operation === "aggregate" ? "#8b5cf6" : "#60a5fa",
                      background: q.operation === "aggregate" ? "rgba(139,92,246,0.1)" : "rgba(96,165,250,0.1)",
                      padding: "2px 6px",
                      borderRadius: 3,
                      display: "inline-block",
                    }}
                  >
                    {q.operation}
                  </span>
                  <span style={{ fontSize: 10, fontFamily: "'JetBrains Mono', monospace", color: "#475569", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{q.filter}</span>
                  <span style={{ fontSize: 10, fontFamily: "'JetBrains Mono', monospace", color: "#334155", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{q.projection ?? "null"}</span>
                  <span style={{ fontSize: 11, fontFamily: "'JetBrains Mono', monospace", color: "var(--foreground)", textAlign: "right" }}>{q.resultCount}</span>
                  <span style={{ fontSize: 11, fontFamily: "'JetBrains Mono', monospace", color: "#475569" }}>{q.duration}</span>
                  <span>
                    {q.authorized ? (
                      <CheckCircle size={13} color="#10b981" />
                    ) : (
                      <AlertCircle size={13} color="#ef4444" />
                    )}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === "collections" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {collections.map((c) => (
            <div key={c.name} style={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8, padding: "18px 20px" }}>
              <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 14 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <Database size={16} color="#f59e0b" />
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 500, color: "var(--foreground)", fontFamily: "'JetBrains Mono', monospace" }}>{c.name}</div>
                    <div style={{ fontSize: 11, color: "#475569", marginTop: 2 }}>db: {c.db}</div>
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, color: "#10b981" }}>
                  <ShieldCheck size={13} /> Schema cached
                </div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginBottom: 14 }}>
                {[
                  { label: "Documents", value: c.docCount.toLocaleString() },
                  { label: "Avg doc size", value: c.avgDocSize },
                  { label: "Indexes", value: String(c.indexes) },
                ].map((f) => (
                  <div key={f.label}>
                    <div style={{ fontSize: 10, color: "#475569", textTransform: "uppercase", letterSpacing: "0.07em" }}>{f.label}</div>
                    <div style={{ fontSize: 16, fontWeight: 600, color: "var(--foreground)", fontFamily: "'JetBrains Mono', monospace", marginTop: 2 }}>{f.value}</div>
                  </div>
                ))}
              </div>
              <div>
                <div style={{ fontSize: 10, color: "#475569", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 6 }}>Authorized Users</div>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {c.authorized.map((u) => (
                    <span
                      key={u}
                      style={{
                        fontSize: 11,
                        fontFamily: "'JetBrains Mono', monospace",
                        color: "#60a5fa",
                        background: "rgba(96,165,250,0.1)",
                        border: "1px solid rgba(96,165,250,0.2)",
                        padding: "3px 8px",
                        borderRadius: 4,
                      }}
                    >
                      {u}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

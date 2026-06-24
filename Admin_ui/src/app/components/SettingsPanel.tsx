import { Settings, Save } from "lucide-react";
import { useState } from "react";

const configGroups = [
  {
    title: "Database",
    fields: [
      { key: "DATABASE_URL", label: "PostgreSQL URL", value: "postgresql://pws:***@db.internal:5432/pws_prod", type: "password" },
      { key: "MONGO_URI", label: "MongoDB URI (catalog)", value: "mongodb://mongo.internal:27017", type: "password" },
      { key: "DB_NAME", label: "MongoDB DB Name", value: "pws_catalog", type: "text" },
      { key: "REQUESTS_MONGO_URI", label: "MongoDB URI (requests)", value: "mongodb://mongo.internal:27017", type: "password" },
      { key: "REQUESTS_DB_NAME", label: "MongoDB Requests DB Name", value: "pws_requests", type: "text" },
    ],
  },
  {
    title: "LLM Runtime",
    fields: [
      { key: "OLLAMA_MODEL", label: "Ollama Model", value: "llama3.1:8b-instruct-q4_K_M", type: "text" },
      { key: "OLLAMA_BASE_URL", label: "Ollama Base URL", value: "http://localhost:11434", type: "text" },
    ],
  },
  {
    title: "Rate Limiting",
    fields: [
      { key: "CHAT_RATE_LIMIT", label: "Chat Rate Limit", value: "30/minute", type: "text" },
    ],
  },
  {
    title: "Observability",
    fields: [
      { key: "OTEL_ENABLED", label: "OpenTelemetry Enabled", value: "true", type: "text" },
      { key: "OTEL_EXPORTER_OTLP_ENDPOINT", label: "OTLP Endpoint", value: "http://otel-collector:4317", type: "text" },
      { key: "LOG_LEVEL", label: "Log Level", value: "INFO", type: "text" },
    ],
  },
];

export function SettingsPanel() {
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div style={{ padding: "24px", maxWidth: 700, display: "flex", flexDirection: "column", gap: 24, overflow: "auto", height: "100%" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <h1 style={{ color: "var(--foreground)", margin: 0 }}>Settings</h1>
          <p style={{ color: "var(--muted-foreground)", margin: "4px 0 0", fontSize: 13 }}>
            Environment configuration for the PWS backend
          </p>
        </div>
        <button
          onClick={handleSave}
          style={{
            padding: "7px 16px",
            background: saved ? "rgba(16,185,129,0.15)" : "rgba(59,130,246,0.15)",
            border: saved ? "1px solid rgba(16,185,129,0.4)" : "1px solid rgba(59,130,246,0.4)",
            borderRadius: 5,
            color: saved ? "#10b981" : "#60a5fa",
            fontSize: 12,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: 6,
            transition: "all 0.2s",
          }}
        >
          <Save size={13} /> {saved ? "Saved!" : "Save Changes"}
        </button>
      </div>

      {configGroups.map((group) => (
        <div key={group.title} style={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8, overflow: "hidden" }}>
          <div
            style={{
              padding: "12px 18px",
              borderBottom: "1px solid var(--border)",
              fontSize: 11,
              color: "var(--muted-foreground)",
              textTransform: "uppercase",
              letterSpacing: "0.08em",
              fontWeight: 500,
            }}
          >
            {group.title}
          </div>
          <div style={{ padding: "14px 18px", display: "flex", flexDirection: "column", gap: 14 }}>
            {group.fields.map((f) => (
              <div key={f.key}>
                <div style={{ display: "flex", gap: 10, marginBottom: 6 }}>
                  <label style={{ fontSize: 12, color: "var(--foreground)", fontWeight: 500 }}>{f.label}</label>
                  <span style={{ fontSize: 10, fontFamily: "'JetBrains Mono', monospace", color: "#475569", background: "rgba(255,255,255,0.04)", padding: "2px 6px", borderRadius: 3 }}>{f.key}</span>
                </div>
                <input
                  type={f.type === "password" ? "password" : "text"}
                  defaultValue={f.value}
                  style={{
                    width: "100%",
                    padding: "8px 12px",
                    background: "var(--input-background)",
                    border: "1px solid var(--border)",
                    borderRadius: 5,
                    color: "var(--foreground)",
                    fontSize: 12,
                    fontFamily: "'JetBrains Mono', monospace",
                    outline: "none",
                    boxSizing: "border-box",
                  }}
                  onFocus={(e) => { e.currentTarget.style.borderColor = "rgba(59,130,246,0.5)"; }}
                  onBlur={(e) => { e.currentTarget.style.borderColor = "var(--border)"; }}
                />
              </div>
            ))}
          </div>
        </div>
      ))}

      <div style={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8, padding: "16px 18px" }}>
        <div style={{ fontSize: 11, color: "var(--muted-foreground)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 14 }}>API Endpoints</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {[
            { method: "GET", path: "/health", desc: "Health check" },
            { method: "GET", path: "/debug/status", desc: "Full system status" },
            { method: "GET", path: "/debug/logs", desc: "In-memory request log buffer" },
            { method: "POST", path: "/chat", desc: "Send message (rate-limited 30/min)" },
            { method: "POST", path: "/conversations", desc: "Create conversation" },
            { method: "GET", path: "/conversations/{user_id}", desc: "List user conversations" },
            { method: "GET", path: "/memories/{user_id}", desc: "Get all user memories" },
          ].map((e) => (
            <div key={e.path} style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span
                style={{
                  fontSize: 10,
                  fontFamily: "'JetBrains Mono', monospace",
                  color: e.method === "GET" ? "#10b981" : e.method === "POST" ? "#60a5fa" : "#ef4444",
                  background: e.method === "GET" ? "rgba(16,185,129,0.1)" : e.method === "POST" ? "rgba(96,165,250,0.1)" : "rgba(239,68,68,0.1)",
                  padding: "2px 6px",
                  borderRadius: 3,
                  minWidth: 38,
                  textAlign: "center",
                }}
              >
                {e.method}
              </span>
              <span style={{ fontSize: 12, fontFamily: "'JetBrains Mono', monospace", color: "var(--foreground)", minWidth: 280 }}>{e.path}</span>
              <span style={{ fontSize: 11, color: "#475569" }}>{e.desc}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

import { useState } from "react";
import { Sidebar } from "./components/Sidebar";
import { Overview } from "./components/Overview";
import { Conversations } from "./components/Conversations";
import { MemoryManager } from "./components/MemoryManager";
import { WorkerQueue } from "./components/WorkerQueue";
import { MongoEngine } from "./components/MongoEngine";
import { Observability } from "./components/Observability";
import { UsersPanel } from "./components/UsersPanel";
import { SettingsPanel } from "./components/SettingsPanel";

const pageTitles: Record<string, string> = {
  overview: "Overview",
  conversations: "Conversations",
  memory: "Memory Store",
  workers: "Worker Queue",
  mongo: "Mongo Engine",
  observability: "Observability",
  users: "Identity / Users",
  settings: "Settings",
};

export default function App() {
  const [page, setPage] = useState("overview");

  return (
    <div
      style={{
        display: "flex",
        width: "100vw",
        height: "100vh",
        background: "var(--background)",
        color: "var(--foreground)",
        fontFamily: "'Inter', system-ui, sans-serif",
        overflow: "hidden",
      }}
    >
      <Sidebar active={page} onNavigate={setPage} />

      {/* Main content */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden", minWidth: 0 }}>
        {/* Top bar */}
        <div
          style={{
            height: 46,
            borderBottom: "1px solid var(--border)",
            display: "flex",
            alignItems: "center",
            padding: "0 24px",
            gap: 12,
            background: "rgba(10,12,16,0.8)",
            backdropFilter: "blur(8px)",
            flexShrink: 0,
          }}
        >
          <span style={{ fontSize: 13, color: "var(--muted-foreground)" }}>PWS Admin</span>
          <span style={{ color: "#1e293b" }}>/</span>
          <span style={{ fontSize: 13, color: "var(--foreground)", fontWeight: 500 }}>{pageTitles[page]}</span>
          <div style={{ marginLeft: "auto", display: "flex", gap: 12, alignItems: "center" }}>
            <span style={{ fontSize: 11, color: "#475569", fontFamily: "'JetBrains Mono', monospace" }}>
              {new Date().toLocaleTimeString("en-US", { hour12: false })}
            </span>
            <div
              style={{
                width: 26,
                height: 26,
                borderRadius: "50%",
                background: "rgba(59,130,246,0.2)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 11,
                color: "#60a5fa",
                fontWeight: 600,
              }}
            >
              A
            </div>
          </div>
        </div>

        {/* Page content */}
        <div style={{ flex: 1, overflow: "hidden" }}>
          {page === "overview" && <Overview />}
          {page === "conversations" && <Conversations />}
          {page === "memory" && <MemoryManager />}
          {page === "workers" && <WorkerQueue />}
          {page === "mongo" && <MongoEngine />}
          {page === "observability" && <Observability />}
          {page === "users" && <UsersPanel />}
          {page === "settings" && <SettingsPanel />}
        </div>
      </div>
    </div>
  );
}

import { useState } from "react";
import { User, Shield, Brain, MessageSquare, Clock, ChevronRight } from "lucide-react";

const users = [
  {
    id: "ada.lovelace",
    displayName: "Ada Lovelace",
    department: "Engineering — Data Intelligence",
    collections: ["sales_transactions", "item_library"],
    conversations: 24,
    memories: 14,
    lastSeen: "just now",
    status: "active",
    role: "analyst",
  },
  {
    id: "grace.hopper",
    displayName: "Grace Hopper",
    department: "Software Architecture",
    collections: ["employee_records", "item_library"],
    conversations: 38,
    memories: 19,
    lastSeen: "2m ago",
    status: "active",
    role: "architect",
  },
  {
    id: "alan.turing",
    displayName: "Alan Turing",
    department: "Research & Development",
    collections: ["item_library"],
    conversations: 11,
    memories: 6,
    lastSeen: "8m ago",
    status: "active",
    role: "researcher",
  },
  {
    id: "tim.berners-lee",
    displayName: "Tim Berners-Lee",
    department: "Platform Engineering",
    collections: ["item_library"],
    conversations: 7,
    memories: 4,
    lastSeen: "1h ago",
    status: "inactive",
    role: "engineer",
  },
  {
    id: "linus.torvalds",
    displayName: "Linus Torvalds",
    department: "Infrastructure",
    collections: ["document_requests"],
    conversations: 5,
    memories: 3,
    lastSeen: "2h ago",
    status: "inactive",
    role: "engineer",
  },
  {
    id: "guest_4812",
    displayName: "Guest #4812",
    department: "—",
    collections: [],
    conversations: 2,
    memories: 0,
    lastSeen: "3h ago",
    status: "inactive",
    role: "guest",
  },
];

const roleColors: Record<string, string> = {
  analyst: "#60a5fa",
  architect: "#8b5cf6",
  researcher: "#10b981",
  engineer: "#f59e0b",
  guest: "#475569",
};

export function UsersPanel() {
  const [selected, setSelected] = useState<string | null>(null);
  const selectedUser = users.find((u) => u.id === selected);

  return (
    <div style={{ display: "flex", height: "100%", overflow: "hidden" }}>
      {/* List */}
      <div style={{ flex: 1, padding: "24px", display: "flex", flexDirection: "column", gap: 16, overflow: "auto" }}>
        <div>
          <h1 style={{ color: "var(--foreground)", margin: 0 }}>Identity & Users</h1>
          <p style={{ color: "var(--muted-foreground)", margin: "4px 0 0", fontSize: 13 }}>
            Resolved identities, access scopes, and memory partitions
          </p>
        </div>

        {/* Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
          {[
            { label: "Total Users", value: users.length, color: "#60a5fa" },
            { label: "Active Now", value: users.filter((u) => u.status === "active").length, color: "#10b981" },
            { label: "Guest Sessions", value: users.filter((u) => u.role === "guest").length, color: "#f59e0b" },
            { label: "Total Memories", value: users.reduce((a, u) => a + u.memories, 0), color: "#8b5cf6" },
          ].map((s) => (
            <div key={s.label} style={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 7, padding: "14px 16px" }}>
              <div style={{ fontSize: 10, color: "var(--muted-foreground)", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 4 }}>{s.label}</div>
              <div style={{ fontSize: 22, fontWeight: 600, color: s.color, fontFamily: "'JetBrains Mono', monospace" }}>{s.value}</div>
            </div>
          ))}
        </div>

        {/* User cards */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 12 }}>
          {users.map((u) => (
            <div
              key={u.id}
              onClick={() => setSelected(u.id === selected ? null : u.id)}
              style={{
                background: "var(--card)",
                border: selected === u.id ? "1px solid rgba(59,130,246,0.4)" : "1px solid var(--border)",
                borderRadius: 8,
                padding: "16px 18px",
                cursor: "pointer",
                transition: "border-color 0.15s",
              }}
            >
              <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 12 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: "50%",
                      background: `${roleColors[u.role] ?? "#475569"}20`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 14,
                      fontWeight: 600,
                      color: roleColors[u.role] ?? "#475569",
                    }}
                  >
                    {u.displayName[0]}
                  </div>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 500, color: "var(--foreground)" }}>{u.displayName}</div>
                    <div style={{ fontSize: 11, color: "var(--muted-foreground)", fontFamily: "'JetBrains Mono', monospace", marginTop: 1 }}>{u.id}</div>
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <div
                    style={{
                      width: 6,
                      height: 6,
                      borderRadius: "50%",
                      background: u.status === "active" ? "#10b981" : "#334155",
                      boxShadow: u.status === "active" ? "0 0 5px #10b981" : "none",
                    }}
                  />
                  <span
                    style={{
                      fontSize: 10,
                      fontFamily: "'JetBrains Mono', monospace",
                      color: roleColors[u.role] ?? "#475569",
                      background: `${roleColors[u.role] ?? "#475569"}18`,
                      padding: "2px 6px",
                      borderRadius: 3,
                    }}
                  >
                    {u.role}
                  </span>
                </div>
              </div>

              <div style={{ fontSize: 11, color: "#475569", marginBottom: 12 }}>{u.department}</div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
                <div style={{ textAlign: "center" }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 4, color: "#60a5fa" }}>
                    <MessageSquare size={11} />
                    <span style={{ fontSize: 14, fontWeight: 600 }}>{u.conversations}</span>
                  </div>
                  <div style={{ fontSize: 9, color: "#475569", textTransform: "uppercase", letterSpacing: "0.06em", marginTop: 2 }}>Conversations</div>
                </div>
                <div style={{ textAlign: "center" }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 4, color: "#8b5cf6" }}>
                    <Brain size={11} />
                    <span style={{ fontSize: 14, fontWeight: 600 }}>{u.memories}</span>
                  </div>
                  <div style={{ fontSize: 9, color: "#475569", textTransform: "uppercase", letterSpacing: "0.06em", marginTop: 2 }}>Memories</div>
                </div>
                <div style={{ textAlign: "center" }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 4, color: "#f59e0b" }}>
                    <Shield size={11} />
                    <span style={{ fontSize: 14, fontWeight: 600 }}>{u.collections.length}</span>
                  </div>
                  <div style={{ fontSize: 9, color: "#475569", textTransform: "uppercase", letterSpacing: "0.06em", marginTop: 2 }}>Collections</div>
                </div>
              </div>

              <div style={{ marginTop: 12, fontSize: 10, color: "#334155", fontFamily: "'JetBrains Mono', monospace", display: "flex", alignItems: "center", gap: 4 }}>
                <Clock size={9} /> {u.lastSeen}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Detail pane */}
      {selectedUser && (
        <div style={{ width: 280, borderLeft: "1px solid var(--border)", padding: "20px", overflowY: "auto", display: "flex", flexDirection: "column", gap: 16 }}>
          <div>
            <div style={{ fontSize: 13, fontWeight: 500, color: "var(--foreground)" }}>User Detail</div>
            <div style={{ fontSize: 10, color: "var(--muted-foreground)", fontFamily: "'JetBrains Mono', monospace", marginTop: 2 }}>{selectedUser.id}</div>
          </div>

          {[
            { label: "Display Name", value: selectedUser.displayName },
            { label: "Department", value: selectedUser.department },
            { label: "Role", value: selectedUser.role },
            { label: "Status", value: selectedUser.status },
            { label: "Last Seen", value: selectedUser.lastSeen },
            { label: "Conversations", value: String(selectedUser.conversations) },
            { label: "Memory Records", value: String(selectedUser.memories) },
          ].map((f) => (
            <div key={f.label}>
              <div style={{ fontSize: 10, color: "#475569", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 3 }}>{f.label}</div>
              <div style={{ fontSize: 12, color: "var(--foreground)", fontFamily: "'JetBrains Mono', monospace" }}>{f.value}</div>
            </div>
          ))}

          <div>
            <div style={{ fontSize: 10, color: "#475569", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 8 }}>Authorized Collections</div>
            {selectedUser.collections.length === 0 ? (
              <div style={{ fontSize: 12, color: "#334155", fontFamily: "'JetBrains Mono', monospace" }}>none (guest)</div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                {selectedUser.collections.map((c) => (
                  <div
                    key={c}
                    style={{
                      fontSize: 11,
                      fontFamily: "'JetBrains Mono', monospace",
                      color: "#f59e0b",
                      background: "rgba(245,158,11,0.08)",
                      border: "1px solid rgba(245,158,11,0.2)",
                      padding: "4px 8px",
                      borderRadius: 4,
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                    }}
                  >
                    <Shield size={10} /> {c}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <div style={{ fontSize: 10, color: "#475569", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 8 }}>Memory Namespace</div>
            <div style={{ fontSize: 11, fontFamily: "'JetBrains Mono', monospace", color: "#60a5fa", background: "rgba(96,165,250,0.08)", border: "1px solid rgba(96,165,250,0.2)", padding: "6px 10px", borderRadius: 4 }}>
              ("memories", "{selectedUser.id}")
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <button style={{ padding: "7px", border: "1px solid rgba(239,68,68,0.3)", borderRadius: 5, background: "rgba(239,68,68,0.08)", color: "#ef4444", fontSize: 12, cursor: "pointer" }}>
              Delete All Memories
            </button>
            <button style={{ padding: "7px", border: "1px solid var(--border)", borderRadius: 5, background: "transparent", color: "var(--muted-foreground)", fontSize: 12, cursor: "pointer" }}>
              Delete All Conversations
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

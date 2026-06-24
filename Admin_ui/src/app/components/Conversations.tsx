import { useState } from "react";
import { MessageSquare, ChevronRight, Trash2, Search, Clock, User } from "lucide-react";

const conversations = [
  {
    id: "conv_8fa2c1",
    userId: "ada.lovelace",
    title: "Quarterly sales data analysis",
    route: "mongo",
    messageCount: 14,
    created: "2026-06-17 09:12",
    updated: "2026-06-17 10:48",
    status: "active",
  },
  {
    id: "conv_7bc1e9",
    userId: "grace.hopper",
    title: "Request certificate of employment",
    route: "document",
    messageCount: 6,
    created: "2026-06-17 08:55",
    updated: "2026-06-17 09:01",
    status: "completed",
  },
  {
    id: "conv_6de9a3",
    userId: "alan.turing",
    title: "Catalog search: hardware accessories",
    route: "catalog",
    messageCount: 9,
    created: "2026-06-17 08:30",
    updated: "2026-06-17 08:44",
    status: "active",
  },
  {
    id: "conv_5ef3b2",
    userId: "guest_4812",
    title: "General assistance",
    route: "chat",
    messageCount: 2,
    created: "2026-06-17 08:10",
    updated: "2026-06-17 08:11",
    status: "error",
  },
  {
    id: "conv_4cd8f7",
    userId: "ada.lovelace",
    title: "Inventory count verification",
    route: "mongo",
    messageCount: 22,
    created: "2026-06-16 15:42",
    updated: "2026-06-16 16:30",
    status: "completed",
  },
  {
    id: "conv_3ab7d5",
    userId: "grace.hopper",
    title: "Memory context test",
    route: "chat",
    messageCount: 31,
    created: "2026-06-16 14:10",
    updated: "2026-06-16 15:58",
    status: "completed",
  },
  {
    id: "conv_2ba6c4",
    userId: "tim.berners-lee",
    title: "Find product by SKU range",
    route: "mongo",
    messageCount: 8,
    created: "2026-06-16 13:00",
    updated: "2026-06-16 13:22",
    status: "completed",
  },
  {
    id: "conv_1a5b3e",
    userId: "linus.torvalds",
    title: "Document status inquiry",
    route: "document",
    messageCount: 4,
    created: "2026-06-16 11:45",
    updated: "2026-06-16 11:48",
    status: "active",
  },
];

const sampleMessages: Record<string, { role: string; content: string; ts: string }[]> = {
  conv_8fa2c1: [
    { role: "user", content: "/find Show me quarterly sales data for Q2 2026 broken down by region", ts: "09:12:04" },
    { role: "assistant", content: "I found 1,284 records in the sales_transactions collection for Q2 2026. Here's the breakdown by region:\n\n• APAC: 412 transactions — $2.4M\n• EMEA: 388 transactions — $1.9M\n• Americas: 484 transactions — $3.1M\n\nTotal Q2 revenue: $7.4M across 1,284 transactions.", ts: "09:12:07" },
    { role: "user", content: "Compare that to Q1 2026", ts: "09:14:22" },
    { role: "assistant", content: "Q1 2026 had 1,098 transactions totalling $6.2M. QoQ growth is +19.4% in revenue and +16.9% in volume. APAC shows the highest growth at +31%.", ts: "09:14:26" },
  ],
  conv_7bc1e9: [
    { role: "user", content: "/request I need a certificate of employment for visa purposes", ts: "08:55:11" },
    { role: "assistant", content: "I've queued a certificate of employment request. Your request ID is DOC-2026-0614. I'll send the document to your registered email once it's ready. Typical processing time is 1-2 business days.", ts: "08:55:13" },
    { role: "user", content: "/status DOC-2026-0614", ts: "09:00:44" },
    { role: "assistant", content: "Request DOC-2026-0614 is currently processing. Started at 08:56 UTC. Estimated completion in ~30 minutes.", ts: "09:00:45" },
  ],
};

const routeColors: Record<string, string> = {
  chat: "#60a5fa",
  mongo: "#f59e0b",
  document: "#8b5cf6",
  catalog: "#10b981",
};

export function Conversations() {
  const [selected, setSelected] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [filterRoute, setFilterRoute] = useState("all");

  const filtered = conversations.filter((c) => {
    const matchSearch = c.title.toLowerCase().includes(search.toLowerCase()) || c.userId.includes(search);
    const matchRoute = filterRoute === "all" || c.route === filterRoute;
    return matchSearch && matchRoute;
  });

  const selectedConv = conversations.find((c) => c.id === selected);
  const messages = selected ? sampleMessages[selected] ?? [] : [];

  return (
    <div style={{ display: "flex", height: "100%", overflow: "hidden" }}>
      {/* Left list */}
      <div
        style={{
          width: 360,
          minWidth: 360,
          borderRight: "1px solid var(--border)",
          display: "flex",
          flexDirection: "column",
          height: "100%",
        }}
      >
        {/* Toolbar */}
        <div style={{ padding: "16px", borderBottom: "1px solid var(--border)" }}>
          <div style={{ position: "relative", marginBottom: 10 }}>
            <Search size={13} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "#475569" }} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search conversations…"
              style={{
                width: "100%",
                padding: "7px 10px 7px 32px",
                background: "var(--input-background)",
                border: "1px solid var(--border)",
                borderRadius: 5,
                color: "var(--foreground)",
                fontSize: 12,
                outline: "none",
                boxSizing: "border-box",
              }}
            />
          </div>
          <div style={{ display: "flex", gap: 6 }}>
            {["all", "chat", "mongo", "document", "catalog"].map((r) => (
              <button
                key={r}
                onClick={() => setFilterRoute(r)}
                style={{
                  padding: "3px 8px",
                  borderRadius: 4,
                  border: "1px solid var(--border)",
                  fontSize: 11,
                  cursor: "pointer",
                  fontFamily: "'JetBrains Mono', monospace",
                  background: filterRoute === r ? "rgba(59,130,246,0.15)" : "transparent",
                  color: filterRoute === r ? "#60a5fa" : "var(--muted-foreground)",
                }}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        {/* List */}
        <div style={{ flex: 1, overflowY: "auto" }}>
          {filtered.map((c) => (
            <div
              key={c.id}
              onClick={() => setSelected(c.id)}
              style={{
                padding: "12px 16px",
                borderBottom: "1px solid rgba(255,255,255,0.04)",
                cursor: "pointer",
                background: selected === c.id ? "rgba(59,130,246,0.08)" : "transparent",
                borderLeft: selected === c.id ? "2px solid #3b82f6" : "2px solid transparent",
                transition: "background 0.1s",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 4 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <span
                    style={{
                      fontSize: 10,
                      fontFamily: "'JetBrains Mono', monospace",
                      color: routeColors[c.route] ?? "#94a3b8",
                      background: `${routeColors[c.route] ?? "#94a3b8"}18`,
                      padding: "2px 6px",
                      borderRadius: 3,
                    }}
                  >
                    {c.route}
                  </span>
                  <span
                    style={{
                      width: 6,
                      height: 6,
                      borderRadius: "50%",
                      background: c.status === "active" ? "#10b981" : c.status === "error" ? "#ef4444" : "#334155",
                      display: "inline-block",
                    }}
                  />
                </div>
                <span style={{ fontSize: 10, color: "#475569", fontFamily: "'JetBrains Mono', monospace" }}>{c.updated.split(" ")[1]}</span>
              </div>
              <div style={{ fontSize: 13, color: "var(--foreground)", marginBottom: 4, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {c.title}
              </div>
              <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                <span style={{ fontSize: 11, color: "var(--muted-foreground)", display: "flex", alignItems: "center", gap: 4 }}>
                  <User size={10} /> {c.userId}
                </span>
                <span style={{ fontSize: 11, color: "#475569", fontFamily: "'JetBrains Mono', monospace" }}>
                  {c.messageCount} msgs
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right detail */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        {selectedConv ? (
          <>
            {/* Header */}
            <div
              style={{
                padding: "14px 20px",
                borderBottom: "1px solid var(--border)",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <div>
                <div style={{ fontSize: 14, fontWeight: 500, color: "var(--foreground)" }}>{selectedConv.title}</div>
                <div style={{ fontSize: 11, color: "var(--muted-foreground)", marginTop: 2, fontFamily: "'JetBrains Mono', monospace" }}>
                  {selectedConv.id} · {selectedConv.userId}
                </div>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button
                  style={{
                    padding: "5px 10px",
                    border: "1px solid rgba(239,68,68,0.3)",
                    borderRadius: 4,
                    background: "rgba(239,68,68,0.08)",
                    color: "#ef4444",
                    fontSize: 12,
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: 5,
                  }}
                >
                  <Trash2 size={12} /> Delete
                </button>
              </div>
            </div>

            {/* Messages */}
            <div style={{ flex: 1, overflowY: "auto", padding: "20px" }}>
              {messages.length === 0 ? (
                <div style={{ color: "var(--muted-foreground)", fontSize: 13, textAlign: "center", paddingTop: 40 }}>
                  No messages to preview for this conversation.
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                  {messages.map((m, i) => (
                    <div key={i} style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                      <div
                        style={{
                          width: 28,
                          height: 28,
                          borderRadius: "50%",
                          background: m.role === "user" ? "rgba(59,130,246,0.2)" : "rgba(16,185,129,0.2)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0,
                          fontSize: 10,
                          fontFamily: "'JetBrains Mono', monospace",
                          color: m.role === "user" ? "#60a5fa" : "#10b981",
                        }}
                      >
                        {m.role === "user" ? "U" : "A"}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                          <span style={{ fontSize: 12, fontWeight: 500, color: m.role === "user" ? "#60a5fa" : "#10b981" }}>
                            {m.role === "user" ? selectedConv.userId : "assistant"}
                          </span>
                          <span style={{ fontSize: 10, color: "#475569", fontFamily: "'JetBrains Mono', monospace" }}>{m.ts}</span>
                        </div>
                        <div
                          style={{
                            fontSize: 13,
                            color: "var(--foreground)",
                            background: "rgba(255,255,255,0.03)",
                            border: "1px solid rgba(255,255,255,0.06)",
                            borderRadius: 6,
                            padding: "10px 14px",
                            whiteSpace: "pre-wrap",
                            lineHeight: 1.6,
                          }}
                        >
                          {m.content}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Meta footer */}
            <div
              style={{
                padding: "10px 20px",
                borderTop: "1px solid var(--border)",
                display: "flex",
                gap: 20,
                fontSize: 11,
                color: "#475569",
                fontFamily: "'JetBrains Mono', monospace",
              }}
            >
              <span><Clock size={10} style={{ verticalAlign: "middle" }} /> created {selectedConv.created}</span>
              <span>updated {selectedConv.updated}</span>
              <span>{selectedConv.messageCount} messages</span>
              <span>route: {selectedConv.route}</span>
            </div>
          </>
        ) : (
          <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10 }}>
            <MessageSquare size={32} color="#1e293b" />
            <div style={{ color: "var(--muted-foreground)", fontSize: 13 }}>Select a conversation to inspect</div>
          </div>
        )}
      </div>
    </div>
  );
}

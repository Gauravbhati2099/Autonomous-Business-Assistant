import { useState } from "react";
import { Brain, Trash2, Search, RefreshCw, Shield, Clock, Star } from "lucide-react";

const allMemories = [
  { id: "mem_001", userId: "ada.lovelace", category: "identity", attribute: "full_name", content: "Ada Lovelace", importance: 0.95, confidence: 0.99, scope: "user", created: "2026-06-10", expires: null, accesses: 38 },
  { id: "mem_002", userId: "ada.lovelace", category: "identity", attribute: "department", content: "Engineering — Data Intelligence", importance: 0.88, confidence: 0.95, scope: "user", created: "2026-06-10", expires: null, accesses: 22 },
  { id: "mem_003", userId: "ada.lovelace", category: "project", attribute: "current_project", content: "Q2 2026 Sales Analysis Dashboard", importance: 0.72, confidence: 0.85, scope: "session", created: "2026-06-15", expires: "2026-07-15", accesses: 9 },
  { id: "mem_004", userId: "ada.lovelace", category: "preference", attribute: "preferred_format", content: "Tabular output with regional breakdown", importance: 0.65, confidence: 0.78, scope: "user", created: "2026-06-12", expires: null, accesses: 14 },
  { id: "mem_005", userId: "grace.hopper", category: "identity", attribute: "full_name", content: "Grace Hopper", importance: 0.95, confidence: 0.99, scope: "user", created: "2026-06-08", expires: null, accesses: 51 },
  { id: "mem_006", userId: "grace.hopper", category: "identity", attribute: "role", content: "Senior Software Architect", importance: 0.9, confidence: 0.97, scope: "user", created: "2026-06-08", expires: null, accesses: 30 },
  { id: "mem_007", userId: "grace.hopper", category: "fact", attribute: "timezone", content: "UTC-5 (EST)", importance: 0.6, confidence: 0.88, scope: "user", created: "2026-06-09", expires: null, accesses: 17 },
  { id: "mem_008", userId: "alan.turing", category: "identity", attribute: "full_name", content: "Alan Turing", importance: 0.95, confidence: 0.99, scope: "user", created: "2026-06-11", expires: null, accesses: 29 },
  { id: "mem_009", userId: "alan.turing", category: "project", attribute: "current_task", content: "Evaluating hardware catalog for lab procurement", importance: 0.7, confidence: 0.8, scope: "session", created: "2026-06-17", expires: "2026-06-24", accesses: 2 },
  { id: "mem_010", userId: "tim.berners-lee", category: "identity", attribute: "full_name", content: "Tim Berners-Lee", importance: 0.95, confidence: 0.99, scope: "user", created: "2026-06-14", expires: null, accesses: 11 },
];

const categoryColors: Record<string, string> = {
  identity: "#60a5fa",
  project: "#8b5cf6",
  preference: "#10b981",
  fact: "#f59e0b",
};

export function MemoryManager() {
  const [search, setSearch] = useState("");
  const [filterUser, setFilterUser] = useState("all");
  const [filterCat, setFilterCat] = useState("all");
  const [selected, setSelected] = useState<string | null>(null);

  const users = ["all", ...Array.from(new Set(allMemories.map((m) => m.userId)))];
  const categories = ["all", "identity", "project", "preference", "fact"];

  const filtered = allMemories.filter((m) => {
    const matchSearch = m.content.toLowerCase().includes(search.toLowerCase()) || m.attribute.includes(search);
    const matchUser = filterUser === "all" || m.userId === filterUser;
    const matchCat = filterCat === "all" || m.category === filterCat;
    return matchSearch && matchUser && matchCat;
  });

  const selectedMem = allMemories.find((m) => m.id === selected);

  const barStyle = (val: number, color: string) => ({
    height: 4,
    borderRadius: 2,
    background: `linear-gradient(to right, ${color} ${val * 100}%, rgba(255,255,255,0.06) ${val * 100}%)`,
    marginTop: 3,
  });

  return (
    <div style={{ display: "flex", height: "100%", overflow: "hidden" }}>
      {/* Left panel */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        {/* Toolbar */}
        <div style={{ padding: "16px 20px", borderBottom: "1px solid var(--border)", display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
          <div style={{ position: "relative", flex: 1, minWidth: 180 }}>
            <Search size={13} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "#475569" }} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search memories…"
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
          <select
            value={filterUser}
            onChange={(e) => setFilterUser(e.target.value)}
            style={{ padding: "7px 10px", background: "var(--input-background)", border: "1px solid var(--border)", borderRadius: 5, color: "var(--foreground)", fontSize: 12, cursor: "pointer" }}
          >
            {users.map((u) => <option key={u} value={u}>{u === "all" ? "All users" : u}</option>)}
          </select>
          <select
            value={filterCat}
            onChange={(e) => setFilterCat(e.target.value)}
            style={{ padding: "7px 10px", background: "var(--input-background)", border: "1px solid var(--border)", borderRadius: 5, color: "var(--foreground)", fontSize: 12, cursor: "pointer" }}
          >
            {categories.map((c) => <option key={c} value={c}>{c === "all" ? "All categories" : c}</option>)}
          </select>
          <button
            style={{
              padding: "7px 10px",
              background: "rgba(59,130,246,0.1)",
              border: "1px solid rgba(59,130,246,0.3)",
              borderRadius: 5,
              color: "#60a5fa",
              fontSize: 12,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: 5,
            }}
          >
            <RefreshCw size={12} /> Audit
          </button>
        </div>

        {/* Stats bar */}
        <div
          style={{
            padding: "10px 20px",
            borderBottom: "1px solid var(--border)",
            display: "flex",
            gap: 24,
            background: "rgba(255,255,255,0.015)",
          }}
        >
          {[
            { label: "Total", val: allMemories.length },
            { label: "Identity", val: allMemories.filter((m) => m.category === "identity").length },
            { label: "Project", val: allMemories.filter((m) => m.category === "project").length },
            { label: "Preference", val: allMemories.filter((m) => m.category === "preference").length },
            { label: "Fact", val: allMemories.filter((m) => m.category === "fact").length },
            { label: "Expiring soon", val: 2 },
          ].map((s) => (
            <div key={s.label} style={{ textAlign: "center" }}>
              <div style={{ fontSize: 16, fontWeight: 600, color: "var(--foreground)", lineHeight: 1 }}>{s.val}</div>
              <div style={{ fontSize: 10, color: "var(--muted-foreground)", textTransform: "uppercase", letterSpacing: "0.06em", marginTop: 2 }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Table header */}
        <div
          style={{
            padding: "8px 20px",
            borderBottom: "1px solid var(--border)",
            display: "grid",
            gridTemplateColumns: "110px 90px 100px 1fr 80px 70px 60px",
            gap: 10,
            fontSize: 10,
            color: "#475569",
            textTransform: "uppercase",
            letterSpacing: "0.07em",
            fontFamily: "'JetBrains Mono', monospace",
          }}
        >
          <span>User</span>
          <span>Category</span>
          <span>Attribute</span>
          <span>Content</span>
          <span>Importance</span>
          <span>Scope</span>
          <span>Accesses</span>
        </div>

        {/* Table rows */}
        <div style={{ flex: 1, overflowY: "auto" }}>
          {filtered.map((m) => (
            <div
              key={m.id}
              onClick={() => setSelected(m.id === selected ? null : m.id)}
              style={{
                padding: "10px 20px",
                borderBottom: "1px solid rgba(255,255,255,0.03)",
                display: "grid",
                gridTemplateColumns: "110px 90px 100px 1fr 80px 70px 60px",
                gap: 10,
                alignItems: "center",
                cursor: "pointer",
                background: selected === m.id ? "rgba(59,130,246,0.07)" : "transparent",
                transition: "background 0.1s",
              }}
            >
              <span style={{ fontSize: 12, color: "#60a5fa", fontFamily: "'JetBrains Mono', monospace", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{m.userId.split(".")[0]}</span>
              <span>
                <span
                  style={{
                    fontSize: 10,
                    fontFamily: "'JetBrains Mono', monospace",
                    color: categoryColors[m.category] ?? "#94a3b8",
                    background: `${categoryColors[m.category] ?? "#94a3b8"}18`,
                    padding: "2px 6px",
                    borderRadius: 3,
                  }}
                >
                  {m.category}
                </span>
              </span>
              <span style={{ fontSize: 11, color: "var(--muted-foreground)", fontFamily: "'JetBrains Mono', monospace", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{m.attribute}</span>
              <span style={{ fontSize: 12, color: "var(--foreground)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{m.content}</span>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <div style={{ flex: 1, height: 4, borderRadius: 2, background: "rgba(255,255,255,0.06)", overflow: "hidden" }}>
                  <div style={{ height: "100%", width: `${m.importance * 100}%`, background: m.importance > 0.8 ? "#10b981" : m.importance > 0.6 ? "#f59e0b" : "#64748b", borderRadius: 2 }} />
                </div>
                <span style={{ fontSize: 10, fontFamily: "'JetBrains Mono', monospace", color: "#475569", minWidth: 28, textAlign: "right" }}>{Math.round(m.importance * 100)}%</span>
              </div>
              <span
                style={{
                  fontSize: 10,
                  fontFamily: "'JetBrains Mono', monospace",
                  color: m.scope === "user" ? "#60a5fa" : "#8b5cf6",
                  background: m.scope === "user" ? "rgba(96,165,250,0.1)" : "rgba(139,92,246,0.1)",
                  padding: "2px 6px",
                  borderRadius: 3,
                  display: "inline-block",
                }}
              >
                {m.scope}
              </span>
              <span style={{ fontSize: 11, fontFamily: "'JetBrains Mono', monospace", color: "#475569" }}>{m.accesses}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Right detail */}
      {selectedMem && (
        <div
          style={{
            width: 280,
            borderLeft: "1px solid var(--border)",
            padding: "20px",
            overflowY: "auto",
            display: "flex",
            flexDirection: "column",
            gap: 16,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <div style={{ fontSize: 13, fontWeight: 500, color: "var(--foreground)" }}>Memory Detail</div>
              <div style={{ fontSize: 10, color: "var(--muted-foreground)", fontFamily: "'JetBrains Mono', monospace", marginTop: 2 }}>{selectedMem.id}</div>
            </div>
            <button
              style={{
                padding: "4px 8px",
                border: "1px solid rgba(239,68,68,0.3)",
                borderRadius: 4,
                background: "rgba(239,68,68,0.08)",
                color: "#ef4444",
                fontSize: 11,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: 4,
              }}
            >
              <Trash2 size={11} /> Delete
            </button>
          </div>

          {[
            { label: "User", value: selectedMem.userId },
            { label: "Category", value: selectedMem.category },
            { label: "Attribute", value: selectedMem.attribute },
            { label: "Scope", value: selectedMem.scope },
            { label: "Created", value: selectedMem.created },
            { label: "Expires", value: selectedMem.expires ?? "never" },
            { label: "Accesses", value: String(selectedMem.accesses) },
          ].map((f) => (
            <div key={f.label}>
              <div style={{ fontSize: 10, color: "#475569", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 3 }}>{f.label}</div>
              <div style={{ fontSize: 12, color: "var(--foreground)", fontFamily: "'JetBrains Mono', monospace" }}>{f.value}</div>
            </div>
          ))}

          <div>
            <div style={{ fontSize: 10, color: "#475569", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 6 }}>Content</div>
            <div style={{ fontSize: 13, color: "var(--foreground)", background: "rgba(255,255,255,0.03)", border: "1px solid var(--border)", borderRadius: 5, padding: "10px 12px" }}>
              {selectedMem.content}
            </div>
          </div>

          <div>
            <div style={{ fontSize: 10, color: "#475569", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 8 }}>Scores</div>
            {[
              { label: "Importance", val: selectedMem.importance, color: "#10b981" },
              { label: "Confidence", val: selectedMem.confidence, color: "#60a5fa" },
            ].map((s) => (
              <div key={s.label} style={{ marginBottom: 10 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "var(--muted-foreground)" }}>
                  <span>{s.label}</span>
                  <span style={{ fontFamily: "'JetBrains Mono', monospace" }}>{Math.round(s.val * 100)}%</span>
                </div>
                <div style={barStyle(s.val, s.color)} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

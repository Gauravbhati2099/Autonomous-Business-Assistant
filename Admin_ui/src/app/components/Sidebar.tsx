import {
  LayoutDashboard,
  MessageSquare,
  Brain,
  Activity,
  Database,
  Users,
  Cpu,
  Settings,
  ChevronRight,
  Zap,
} from "lucide-react";

const navItems = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "conversations", label: "Conversations", icon: MessageSquare },
  { id: "memory", label: "Memory Store", icon: Brain },
  { id: "workers", label: "Worker Queue", icon: Cpu },
  { id: "mongo", label: "Mongo Engine", icon: Database },
  { id: "observability", label: "Observability", icon: Activity },
  { id: "users", label: "Identity / Users", icon: Users },
  { id: "settings", label: "Settings", icon: Settings },
];

interface SidebarProps {
  active: string;
  onNavigate: (id: string) => void;
}

export function Sidebar({ active, onNavigate }: SidebarProps) {
  return (
    <aside
      style={{
        width: 220,
        minWidth: 220,
        background: "var(--sidebar)",
        borderRight: "1px solid var(--sidebar-border)",
        display: "flex",
        flexDirection: "column",
        height: "100vh",
        position: "sticky",
        top: 0,
      }}
    >
      {/* Logo */}
      <div
        style={{
          padding: "20px 16px 16px",
          borderBottom: "1px solid var(--sidebar-border)",
          display: "flex",
          alignItems: "center",
          gap: 10,
        }}
      >
        <div
          style={{
            width: 28,
            height: 28,
            borderRadius: 6,
            background: "linear-gradient(135deg, #3b82f6, #8b5cf6)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Zap size={15} color="#fff" />
        </div>
        <div>
          <div style={{ color: "#e2e8f0", fontSize: 12, fontWeight: 600, letterSpacing: "0.05em", lineHeight: 1 }}>PWS</div>
          <div style={{ color: "var(--muted-foreground)", fontSize: 10, fontFamily: "'JetBrains Mono', monospace", letterSpacing: "0.04em" }}>ADMIN CONSOLE</div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: "12px 8px", overflowY: "auto" }}>
        {navItems.map(({ id, label, icon: Icon }) => {
          const isActive = active === id;
          return (
            <button
              key={id}
              onClick={() => onNavigate(id)}
              style={{
                width: "100%",
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "8px 10px",
                borderRadius: 5,
                border: "none",
                cursor: "pointer",
                marginBottom: 2,
                background: isActive ? "rgba(59,130,246,0.12)" : "transparent",
                color: isActive ? "#60a5fa" : "var(--sidebar-foreground)",
                transition: "all 0.12s",
                textAlign: "left",
              }}
              onMouseEnter={(e) => {
                if (!isActive) {
                  (e.currentTarget as HTMLButtonElement).style.background = "rgba(255,255,255,0.04)";
                  (e.currentTarget as HTMLButtonElement).style.color = "#e2e8f0";
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive) {
                  (e.currentTarget as HTMLButtonElement).style.background = "transparent";
                  (e.currentTarget as HTMLButtonElement).style.color = "var(--sidebar-foreground)";
                }
              }}
            >
              <Icon size={15} strokeWidth={isActive ? 2 : 1.5} />
              <span style={{ fontSize: 13, fontWeight: isActive ? 500 : 400, flex: 1 }}>{label}</span>
              {isActive && <ChevronRight size={12} opacity={0.5} />}
            </button>
          );
        })}
      </nav>

      {/* Footer */}
      <div
        style={{
          padding: "12px 16px",
          borderTop: "1px solid var(--sidebar-border)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div
            style={{
              width: 7,
              height: 7,
              borderRadius: "50%",
              background: "#10b981",
              boxShadow: "0 0 6px #10b981",
            }}
          />
          <span style={{ fontSize: 11, color: "var(--muted-foreground)", fontFamily: "'JetBrains Mono', monospace" }}>
            api · online
          </span>
        </div>
        <div style={{ fontSize: 10, color: "#334155", marginTop: 4, fontFamily: "'JetBrains Mono', monospace" }}>
          v1.4.2 · FastAPI
        </div>
      </div>
    </aside>
  );
}

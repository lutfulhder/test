import { Shield, Menu } from "lucide-react";
import { P } from "../../styles/tokens";

export default function Sidebar({ page, setPage, collapsed, setCollapsed, nav }) {
  return (
    <aside
      style={{
        width: collapsed ? 68 : 240,
        background: P.surface,
        borderRight: `1px solid ${P.border}`,
        display: "flex",
        flexDirection: "column",
        transition: "width 0.25s ease",
        flexShrink: 0,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          padding: collapsed ? "18px 14px" : "18px 20px",
          display: "flex",
          alignItems: "center",
          gap: 12,
          borderBottom: `1px solid ${P.border}`,
          minHeight: 62,
        }}
      >
        <div
          style={{
            width: 34,
            height: 34,
            borderRadius: 9,
            background: `linear-gradient(135deg, ${P.accent}, ${P.info})`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <Shield size={18} color="#fff" strokeWidth={2.5} />
        </div>
        {!collapsed && <div style={{ fontSize: 16, fontWeight: 800, color: P.text, letterSpacing: "-0.03em" }}>SecureHub</div>}
      </div>

      <nav style={{ flex: 1, padding: "10px 8px", display: "flex", flexDirection: "column", gap: 2 }}>
        {nav.map((item) => {
          const active = page === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setPage(item.id)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 11,
                padding: collapsed ? "11px 14px" : "10px 14px",
                borderRadius: 9,
                border: "none",
                background: active ? P.accentDim : "transparent",
                color: active ? P.accent : P.textSec,
                cursor: "pointer",
                fontSize: 14,
                fontWeight: active ? 700 : 500,
                width: "100%",
                justifyContent: collapsed ? "center" : "flex-start",
                transition: "all 0.15s",
              }}
              onMouseEnter={(e) => {
                if (!active) {
                  e.currentTarget.style.background = P.hover;
                  e.currentTarget.style.color = P.text;
                }
              }}
              onMouseLeave={(e) => {
                if (!active) {
                  e.currentTarget.style.background = "transparent";
                  e.currentTarget.style.color = P.textSec;
                }
              }}
            >
              <item.icon size={18} />
              {!collapsed && item.label}
            </button>
          );
        })}
      </nav>

      <div style={{ padding: "10px 8px", borderTop: `1px solid ${P.border}` }}>
        <button
          onClick={() => setCollapsed(!collapsed)}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: collapsed ? "center" : "flex-start",
            gap: 11,
            padding: "10px 14px",
            borderRadius: 9,
            border: "none",
            background: "transparent",
            color: P.textMut,
            cursor: "pointer",
            fontSize: 13,
            width: "100%",
          }}
        >
          <Menu size={17} />
          {!collapsed && "Collapse"}
        </button>
      </div>
    </aside>
  );
}

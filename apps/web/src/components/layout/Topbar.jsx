import { Search } from "lucide-react";
import { P } from "../../styles/tokens";
import Avatar from "../ui/Avatar";

export default function Topbar({ title, search, setSearch }) {
  return (
    <header
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 28px",
        height: 62,
        borderBottom: `1px solid ${P.border}`,
        background: P.surface,
        flexShrink: 0,
      }}
    >
      <h1 style={{ fontSize: 18, fontWeight: 800, margin: 0, letterSpacing: "-0.02em" }}>{title}</h1>

      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "7px 14px", borderRadius: 10, border: `1px solid ${P.border}`, background: P.bg, width: 220 }}>
          <Search size={14} color={P.textMut} />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search..." style={{ border: "none", background: "transparent", color: P.text, outline: "none", width: "100%", fontSize: 13 }} />
        </div>
        <Avatar name="James Wright" size={32} color={P.purple} />
      </div>
    </header>
  );
}

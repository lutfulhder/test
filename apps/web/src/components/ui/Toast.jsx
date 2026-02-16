import { useEffect } from "react";
import { X } from "lucide-react";
import { P } from "../../styles/tokens";

export default function Toast({ message, type = "success", onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 3000);
    return () => clearTimeout(t);
  }, [onClose]);

  return (
    <div
      style={{
        position: "fixed",
        bottom: 24,
        right: 24,
        padding: "12px 20px",
        borderRadius: 12,
        background: type === "error" ? P.danger : P.accent,
        color: "#fff",
        fontSize: 14,
        fontWeight: 600,
        zIndex: 999,
        display: "flex",
        alignItems: "center",
        gap: 8,
        boxShadow: "0 8px 32px rgba(0,0,0,0.4)",
      }}
    >
      {message}
      <button onClick={onClose} style={{ background: "none", border: "none", color: "#fff", cursor: "pointer", padding: 0 }}>
        <X size={14} />
      </button>
    </div>
  );
}

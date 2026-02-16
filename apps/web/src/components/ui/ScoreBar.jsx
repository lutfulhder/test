import { P } from "../../styles/tokens";

export default function ScoreBar({ score }) {
  const s = Number(score ?? 0);
  const c = s >= 80 ? P.accent : s >= 60 ? P.warn : P.danger;

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 110 }}>
      <div style={{ flex: 1, height: 6, borderRadius: 3, background: `${c}18` }}>
        <div
          style={{
            width: `${Math.max(0, Math.min(100, s))}%`,
            height: "100%",
            borderRadius: 3,
            background: c,
            transition: "width 0.6s ease",
          }}
        />
      </div>
      <span style={{ fontSize: 13, fontWeight: 600, color: c, minWidth: 26 }}>{s}</span>
    </div>
  );
}

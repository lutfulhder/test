import { P } from "../../styles/tokens";

export default function Badge({ children, variant = "default" }) {
  const v = {
    active: { bg: P.accentDim, c: P.accent },
    inactive: { bg: P.dangerDim, c: P.danger },
    pending: { bg: P.warnDim, c: P.warn },
    admin: { bg: P.purpleDim, c: P.purple },
    manager: { bg: P.infoDim, c: P.info },
    user: { bg: `${P.textMut}22`, c: P.textSec },
    enterprise: { bg: P.purpleDim, c: P.purple },
    business: { bg: P.infoDim, c: P.info },
    starter: { bg: P.warnDim, c: P.warn },
    default: { bg: P.accentDim, c: P.accent },
  };
  const s = v[variant] || v.default;

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 5,
        padding: "4px 10px",
        borderRadius: 8,
        fontSize: 12,
        fontWeight: 600,
        background: s.bg,
        color: s.c,
        textTransform: "capitalize",
      }}
    >
      {variant === "active" && (
        <span style={{ width: 6, height: 6, borderRadius: "50%", background: s.c }} />
      )}
      {children}
    </span>
  );
}

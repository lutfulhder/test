import { P } from "../../styles/tokens";

export default function Avatar({ name, size = 36, color = P.accent }) {
  const initials = String(name)
    .split(" ")
    .filter(Boolean)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: 10,
        background: `${color}18`,
        color,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: size * 0.35,
        fontWeight: 700,
      }}
    >
      {initials}
    </div>
  );
}

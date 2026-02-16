import { Loader2 } from "lucide-react";
import { P } from "../../styles/tokens";

export default function Spinner() {
  return (
    <div style={{ display: "flex", justifyContent: "center", padding: 60 }}>
      <Loader2 size={28} color={P.accent} style={{ animation: "spin 1s linear infinite" }} />
    </div>
  );
}

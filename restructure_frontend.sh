set -e
WEB=/mnt/data/work/apps/web/src
mkdir -p $WEB/app $WEB/pages/Dashboard $WEB/pages/Users/components $WEB/pages/Settings $WEB/components/ui $WEB/components/layout $WEB/api $WEB/styles $WEB/utils

cat > $WEB/styles/tokens.js <<'EOF'
export const P = {
  bg: "#0B0E11",
  surface: "#12161C",
  hover: "#1A1F28",
  border: "#1E2530",
  borderDim: "#161B24",
  text: "#E8ECF1",
  textSec: "#7A8599",
  textMut: "#4A5568",
  accent: "#22D3A7",
  accentDim: "rgba(34,211,167,0.12)",
  warn: "#F59E0B",
  warnDim: "rgba(245,158,11,0.12)",
  danger: "#EF4444",
  dangerDim: "rgba(239,68,68,0.12)",
  info: "#3B82F6",
  infoDim: "rgba(59,130,246,0.12)",
  purple: "#8B5CF6",
  purpleDim: "rgba(139,92,246,0.12)",
};
EOF

cat > $WEB/utils/unwrap.js <<'EOF'
export function unwrap(json) {
  return json && typeof json === "object" && "data" in json ? json.data : json;
}
EOF

cat > $WEB/api/client.js <<'EOF'
import { unwrap } from "../utils/unwrap";

// Backend base URL (no /api). Example: http://localhost:3000
const BASE = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:3000";

export const API_BASE = `${BASE}/api`;

export async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...(options.headers ?? {}) },
    ...options,
  });

  const json = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(json?.error || json?.message || `Request failed (${res.status})`);
  }

  return json;
}

export { unwrap };
EOF

cat > $WEB/api/users.api.js <<'EOF'
import { request } from "./client";

export const UsersAPI = {
  list: (queryString) => request(`/users?${queryString}`),
  stats: () => request("/users/stats"),
  create: (body) => request("/users", { method: "POST", body: JSON.stringify(body) }),
  update: (id, body) => request(`/users/${id}`, { method: "PATCH", body: JSON.stringify(body) }),
  remove: (id) => request(`/users/${id}`, { method: "DELETE" }),
};
EOF

cat > $WEB/api/activity.api.js <<'EOF'
import { request } from "./client";

export const ActivityAPI = {
  list: (limit = 8) => request(`/activity?limit=${limit}`),
};
EOF

cat > $WEB/api/settings.api.js <<'EOF'
import { request } from "./client";

export const SettingsAPI = {
  get: () => request("/settings"),
  patch: (body) => request("/settings", { method: "PATCH", body: JSON.stringify(body) }),
};
EOF

cat > $WEB/components/ui/Badge.jsx <<'EOF'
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
EOF

cat > $WEB/components/ui/Avatar.jsx <<'EOF'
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
EOF

cat > $WEB/components/ui/ScoreBar.jsx <<'EOF'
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
EOF

cat > $WEB/components/ui/Spinner.jsx <<'EOF'
import { Loader2 } from "lucide-react";
import { P } from "../../styles/tokens";

export default function Spinner() {
  return (
    <div style={{ display: "flex", justifyContent: "center", padding: 60 }}>
      <Loader2 size={28} color={P.accent} style={{ animation: "spin 1s linear infinite" }} />
    </div>
  );
}
EOF

cat > $WEB/components/ui/Toast.jsx <<'EOF'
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
EOF

cat > $WEB/components/layout/Sidebar.jsx <<'EOF'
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
EOF

cat > $WEB/components/layout/Topbar.jsx <<'EOF'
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
EOF

cat > $WEB/pages/Users/components/UserModal.jsx <<'EOF'
import { useState } from "react";
import { X } from "lucide-react";
import { P } from "../../../styles/tokens";
import { UsersAPI } from "../../../api/users.api";

export default function UserModal({ user, onClose, onSaved }) {
  const isEdit = !!user?._id;

  const [form, setForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    role: user?.role || "user",
    department: user?.department || "",
    status: user?.status || "pending",
    trainingScore: user?.trainingScore || 0,
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    setSaving(true);
    setError("");
    try {
      if (isEdit) {
        await UsersAPI.update(user._id, form);
      } else {
        await UsersAPI.create(form);
      }
      onSaved();
    } catch (e) {
      setError(e?.message || "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const inputStyle = {
    width: "100%",
    padding: "10px 12px",
    borderRadius: 8,
    border: `1px solid ${P.border}`,
    background: P.bg,
    color: P.text,
    fontSize: 14,
    outline: "none",
    boxSizing: "border-box",
  };

  const labelStyle = {
    fontSize: 13,
    fontWeight: 600,
    color: P.textSec,
    marginBottom: 6,
    display: "block",
  };

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100 }} onClick={onClose}>
      <div style={{ background: P.surface, border: `1px solid ${P.border}`, borderRadius: 20, padding: 28, width: 440, maxHeight: "90vh", overflow: "auto" }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: P.text }}>{isEdit ? "Edit User" : "Add User"}</h3>
          <button onClick={onClose} style={{ background: "none", border: "none", color: P.textMut, cursor: "pointer" }}><X size={20} /></button>
        </div>

        {error && <div style={{ padding: "10px 14px", borderRadius: 10, background: P.dangerDim, color: P.danger, fontSize: 13, marginBottom: 16 }}>{error}</div>}

        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div><label style={labelStyle}>Name</label><input style={inputStyle} value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} /></div>
          <div><label style={labelStyle}>Email</label><input style={inputStyle} type="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} /></div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div>
              <label style={labelStyle}>Role</label>
              <select style={inputStyle} value={form.role} onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}>
                <option value="user">User</option><option value="manager">Manager</option><option value="admin">Admin</option>
              </select>
            </div>
            <div>
              <label style={labelStyle}>Status</label>
              <select style={inputStyle} value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}>
                <option value="pending">Pending</option><option value="active">Active</option><option value="inactive">Inactive</option>
              </select>
            </div>
          </div>
          <div><label style={labelStyle}>Department</label><input style={inputStyle} value={form.department} onChange={(e) => setForm((f) => ({ ...f, department: e.target.value }))} /></div>
          <div>
            <label style={labelStyle}>Training Score ({form.trainingScore})</label>
            <input type="range" min={0} max={100} value={form.trainingScore} onChange={(e) => setForm((f) => ({ ...f, trainingScore: Number(e.target.value) }))} style={{ width: "100%", accentColor: P.accent }} />
          </div>
        </div>

        <div style={{ display: "flex", gap: 10, marginTop: 24, justifyContent: "flex-end" }}>
          <button onClick={onClose} style={{ padding: "10px 18px", borderRadius: 10, border: `1px solid ${P.border}`, background: "transparent", color: P.textSec, fontSize: 14, fontWeight: 600, cursor: "pointer" }}>Cancel</button>
          <button onClick={handleSubmit} disabled={saving} style={{ padding: "10px 22px", borderRadius: 10, border: "none", background: P.accent, color: P.bg, fontSize: 14, fontWeight: 700, cursor: "pointer", opacity: saving ? 0.6 : 1 }}>
            {saving ? "Saving..." : isEdit ? "Update" : "Create"}
          </button>
        </div>
      </div>
    </div>
  );
}
EOF

cat > $WEB/pages/Users/UsersPage.jsx <<'EOF'
import { useCallback, useEffect, useState } from "react";
import { Plus, Trash2, Edit3 } from "lucide-react";
import { P } from "../../styles/tokens";
import { UsersAPI } from "../../api/users.api";
import Spinner from "../../components/ui/Spinner";
import Toast from "../../components/ui/Toast";
import Avatar from "../../components/ui/Avatar";
import Badge from "../../components/ui/Badge";
import ScoreBar from "../../components/ui/ScoreBar";
import UserModal from "./components/UserModal";

export default function UsersPage({ searchQuery }) {
  const [users, setUsers] = useState([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [page, setPage] = useState(1);
  const [modal, setModal] = useState(null);
  const [toast, setToast] = useState(null);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: "10" });
      if (statusFilter) params.set("status", statusFilter);
      if (roleFilter) params.set("role", roleFilter);
      if (searchQuery) params.set("search", searchQuery);

      const res = await UsersAPI.list(params.toString());
      setUsers(res.data ?? []);
      setMeta(res.meta ?? { total: 0, page: 1, totalPages: 1 });
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter, roleFilter, searchQuery]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleDelete = async (user) => {
    if (!confirm(`Delete ${user.name}?`)) return;
    await UsersAPI.remove(user._id);
    setToast({ message: `${user.name} deleted`, type: "success" });
    fetchUsers();
  };

  const handleSaved = () => {
    setModal(null);
    setToast({ message: "User saved", type: "success" });
    fetchUsers();
  };

  const roleColor = (r) => (r === "admin" ? P.purple : r === "manager" ? P.info : P.accent);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
      {modal !== null && <UserModal user={modal?._id ? modal : null} onClose={() => setModal(null)} onSaved={handleSaved} />}

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", gap: 6 }}>
          {[["", "All"], ["active", "Active"], ["inactive", "Inactive"], ["pending", "Pending"]].map(([val, label]) => (
            <button
              key={val}
              onClick={() => {
                setStatusFilter(val);
                setPage(1);
              }}
              style={{
                padding: "7px 14px",
                borderRadius: 8,
                border: `1px solid ${statusFilter === val ? P.accent : P.border}`,
                background: statusFilter === val ? P.accentDim : "transparent",
                color: statusFilter === val ? P.accent : P.textSec,
                fontSize: 13,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              {label}
            </button>
          ))}
          <select
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value);
              setPage(1);
            }}
            style={{
              padding: "7px 12px",
              borderRadius: 8,
              border: `1px solid ${P.border}`,
              background: P.surface,
              color: P.text,
              fontSize: 13,
              cursor: "pointer",
              outline: "none",
              marginLeft: 4,
            }}
          >
            <option value="">All Roles</option>
            <option value="admin">Admin</option>
            <option value="manager">Manager</option>
            <option value="user">User</option>
          </select>
        </div>

        <button
          onClick={() => setModal({})}
          style={{
            padding: "8px 16px",
            borderRadius: 8,
            border: "none",
            background: P.accent,
            color: P.bg,
            fontSize: 13,
            fontWeight: 700,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: 6,
          }}
        >
          <Plus size={15} /> Add User
        </button>
      </div>

      <div style={{ background: P.surface, border: `1px solid ${P.border}`, borderRadius: 16, overflow: "hidden" }}>
        {loading ? (
          <Spinner />
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: `1px solid ${P.border}` }}>
                {["User", "Role", "Dept", "Status", "Score", "Last Active", ""].map((h) => (
                  <th key={h} style={{ padding: "13px 16px", textAlign: "left", fontSize: 11, fontWeight: 600, color: P.textMut, textTransform: "uppercase", letterSpacing: "0.06em" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {users.map((u, i) => (
                <tr
                  key={u._id}
                  style={{ borderBottom: i < users.length - 1 ? `1px solid ${P.borderDim}` : "none", transition: "background 0.12s" }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = P.hover)}
                  onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                >
                  <td style={{ padding: "11px 16px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <Avatar name={u.name} color={roleColor(u.role)} />
                      <div>
                        <div style={{ fontSize: 14, fontWeight: 600, color: P.text }}>{u.name}</div>
                        <div style={{ fontSize: 12, color: P.textSec }}>{u.email}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: "11px 16px" }}><Badge variant={u.role}>{u.role}</Badge></td>
                  <td style={{ padding: "11px 16px", fontSize: 13, color: P.textSec }}>{u.department}</td>
                  <td style={{ padding: "11px 16px" }}><Badge variant={u.status}>{u.status}</Badge></td>
                  <td style={{ padding: "11px 16px" }}><ScoreBar score={u.trainingScore} /></td>
                  <td style={{ padding: "11px 16px", fontSize: 12, color: P.textMut }}>{u.lastActive ? new Date(u.lastActive).toLocaleDateString() : "Never"}</td>
                  <td style={{ padding: "11px 8px" }}>
                    <div style={{ display: "flex", gap: 2 }}>
                      <button onClick={() => setModal(u)} style={{ background: "none", border: "none", color: P.textMut, cursor: "pointer", padding: 6, borderRadius: 6 }} onMouseEnter={(e) => (e.currentTarget.style.color = P.accent)} onMouseLeave={(e) => (e.currentTarget.style.color = P.textMut)}><Edit3 size={15} /></button>
                      <button onClick={() => handleDelete(u)} style={{ background: "none", border: "none", color: P.textMut, cursor: "pointer", padding: 6, borderRadius: 6 }} onMouseEnter={(e) => (e.currentTarget.style.color = P.danger)} onMouseLeave={(e) => (e.currentTarget.style.color = P.textMut)}><Trash2 size={15} /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {users.length === 0 && <tr><td colSpan={7} style={{ padding: 40, textAlign: "center", color: P.textMut }}>No users found</td></tr>}
            </tbody>
          </table>
        )}

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 16px", borderTop: `1px solid ${P.border}` }}>
          <span style={{ fontSize: 13, color: P.textMut }}>{meta.total} users total · Page {meta.page} of {meta.totalPages}</span>
          <div style={{ display: "flex", gap: 4 }}>
            {Array.from({ length: meta.totalPages }, (_, i) => i + 1).slice(0, 5).map((p) => (
              <button key={p} onClick={() => setPage(p)} style={{ width: 32, height: 32, borderRadius: 8, border: `1px solid ${p === page ? P.accent : P.border}`, background: p === page ? P.accentDim : "transparent", color: p === page ? P.accent : P.textSec, fontSize: 13, fontWeight: 600, cursor: "pointer" }}>{p}</button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
EOF

cat > $WEB/pages/Dashboard/DashboardPage.jsx <<'EOF'
import { useEffect, useState } from "react";
import { Users, Settings, BarChart3, AlertTriangle, CheckCircle, Clock, UserPlus, Activity as ActivityIcon, Award } from "lucide-react";
import { P } from "../../styles/tokens";
import { unwrap } from "../../api/client";
import { UsersAPI } from "../../api/users.api";
import { ActivityAPI } from "../../api/activity.api";
import Spinner from "../../components/ui/Spinner";

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [activity, setActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([UsersAPI.stats(), ActivityAPI.list(8)])
      .then(([s, a]) => {
        setStats(unwrap(s) ?? {});
        const aUn = unwrap(a);
        setActivity(Array.isArray(aUn) ? aUn : []);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;

  const totalUsers = stats?.totalUsers ?? stats?.total ?? stats?.count ?? 0;
  const activeUsers = stats?.activeUsers ?? stats?.active ?? 0;
  const avgTrainingScore = stats?.avgTrainingScore ?? stats?.avg ?? 0;
  const pendingInvites = stats?.pendingInvites ?? stats?.pending ?? stats?.byStatus?.pending ?? 0;

  const cards = [
    { title: "Total Users", value: totalUsers, icon: Users, color: P.accent, bg: P.accentDim },
    { title: "Active Users", value: activeUsers, icon: CheckCircle, color: P.info, bg: P.infoDim },
    { title: "Avg Training Score", value: `${avgTrainingScore}%`, icon: Award, color: P.purple, bg: P.purpleDim },
    { title: "Pending Invites", value: pendingInvites, icon: Clock, color: P.warn, bg: P.warnDim },
  ];

  const activityIcons = {
    user_added: UserPlus,
    user_removed: Users,
    settings_changed: Settings,
    report_generated: BarChart3,
    campaign_sent: AlertTriangle,
  };

  const departments = stats?.byDepartment ?? [];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 }}>
        {cards.map((c) => (
          <div key={c.title} style={{ background: P.surface, border: `1px solid ${P.border}`, borderRadius: 16, padding: 22, transition: "border-color 0.2s" }} onMouseEnter={(e) => (e.currentTarget.style.borderColor = c.color)} onMouseLeave={(e) => (e.currentTarget.style.borderColor = P.border)}>
            <div style={{ width: 40, height: 40, borderRadius: 11, background: c.bg, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 14 }}>
              <c.icon size={19} color={c.color} />
            </div>
            <div style={{ fontSize: 28, fontWeight: 700, color: P.text, letterSpacing: "-0.02em" }}>{c.value}</div>
            <div style={{ fontSize: 13, color: P.textSec, marginTop: 4, fontWeight: 500 }}>{c.title}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "3fr 2fr", gap: 14 }}>
        <div style={{ background: P.surface, border: `1px solid ${P.border}`, borderRadius: 16, padding: 24 }}>
          <div style={{ fontSize: 16, fontWeight: 700, color: P.text, marginBottom: 18 }}>Department Scores</div>
          {departments.length === 0 ? (
            <div style={{ color: P.textMut, fontSize: 13 }}>No department stats yet.</div>
          ) : (
            departments.map((d, i) => {
              const c = d.avgScore >= 80 ? P.accent : d.avgScore >= 60 ? P.warn : P.danger;
              return (
                <div key={d.department} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 0", borderBottom: i < departments.length - 1 ? `1px solid ${P.borderDim}` : "none" }}>
                  <div style={{ fontSize: 13, color: P.text, fontWeight: 500, width: 100 }}>{d.department}</div>
                  <div style={{ flex: 1, height: 8, borderRadius: 4, background: `${c}14` }}>
                    <div style={{ width: `${d.avgScore}%`, height: "100%", borderRadius: 4, background: c }} />
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: c, minWidth: 44, textAlign: "right" }}>{d.avgScore}%</div>
                  <div style={{ fontSize: 12, color: P.textMut, minWidth: 50, textAlign: "right" }}>{d.count} users</div>
                </div>
              );
            })
          )}
        </div>

        <div style={{ background: P.surface, border: `1px solid ${P.border}`, borderRadius: 16, padding: 24 }}>
          <div style={{ fontSize: 16, fontWeight: 700, color: P.text, marginBottom: 18 }}>Recent Activity</div>
          {activity.length === 0 ? (
            <div style={{ color: P.textMut, fontSize: 13 }}>No activity yet.</div>
          ) : (
            activity.map((a, i) => {
              const key = a.action ?? a.type;
              const Icon = activityIcons[key] || ActivityIcon;
              return (
                <div key={a._id ?? i} style={{ display: "flex", alignItems: "flex-start", gap: 12, padding: "11px 0", borderBottom: i < activity.length - 1 ? `1px solid ${P.borderDim}` : "none" }}>
                  <div style={{ width: 32, height: 32, borderRadius: 8, background: P.accentDim, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: 2 }}>
                    <Icon size={14} color={P.accent} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, color: P.text, fontWeight: 500, lineHeight: 1.4 }}>{a.message ?? "(no message)"}</div>
                    <div style={{ fontSize: 11, color: P.textMut, marginTop: 3 }}>{a.createdAt ? new Date(a.createdAt).toLocaleString() : ""}</div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
EOF

cat > $WEB/pages/Settings/SettingsPage.jsx <<'EOF'
import { useEffect, useState } from "react";
import { P } from "../../styles/tokens";
import Spinner from "../../components/ui/Spinner";
import Toast from "../../components/ui/Toast";
import Badge from "../../components/ui/Badge";
import { SettingsAPI } from "../../api/settings.api";
import { unwrap } from "../../api/client";

export default function SettingsPage() {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    SettingsAPI.get()
      .then((res) => setSettings(unwrap(res) ?? res))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const toggle = async (key) => {
    setSaving(true);
    try {
      const updated = await SettingsAPI.patch({ [key]: !settings[key] });
      setSettings(unwrap(updated) ?? updated);
      setToast({ message: `${key} updated`, type: "success" });
    } finally {
      setSaving(false);
    }
  };

  const Toggle = ({ value, field }) => (
    <button onClick={() => toggle(field)} disabled={saving} style={{ width: 44, height: 24, borderRadius: 12, border: "none", padding: 2, background: value ? P.accent : P.textMut, cursor: "pointer", transition: "background 0.2s", position: "relative", opacity: saving ? 0.6 : 1 }}>
      <div style={{ width: 20, height: 20, borderRadius: 10, background: "#fff", transition: "transform 0.2s", transform: value ? "translateX(20px)" : "translateX(0)" }} />
    </button>
  );

  if (loading) return <Spinner />;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14, maxWidth: 680 }}>
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}

      <div style={{ background: P.surface, border: `1px solid ${P.border}`, borderRadius: 16, padding: 24 }}>
        <div style={{ fontSize: 16, fontWeight: 700, color: P.text, marginBottom: 4 }}>Organization</div>
        <div style={{ fontSize: 13, color: P.textSec, marginBottom: 18 }}>Your org settings from the database.</div>
        {[{ label: "Name", value: settings?.orgName }, { label: "Domain", value: settings?.domain }, { label: "Plan", value: settings?.plan, badge: true }].map((f) => (
          <div key={f.label} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "13px 0", borderBottom: `1px solid ${P.borderDim}` }}>
            <span style={{ fontSize: 14, color: P.text, fontWeight: 500 }}>{f.label}</span>
            {f.badge ? <Badge variant={f.value}>{f.value}</Badge> : <span style={{ fontSize: 14, color: P.textSec }}>{f.value}</span>}
          </div>
        ))}
      </div>

      <div style={{ background: P.surface, border: `1px solid ${P.border}`, borderRadius: 16, padding: 24 }}>
        <div style={{ fontSize: 16, fontWeight: 700, color: P.text, marginBottom: 4 }}>Security & Training</div>
        <div style={{ fontSize: 13, color: P.textSec, marginBottom: 18 }}>Toggle settings — changes persist to MongoDB immediately.</div>
        {[{ label: "Single Sign-On (SSO)", desc: "Authenticate via identity provider", field: "ssoEnabled" }, { label: "Multi-Factor Auth", desc: "Require MFA for admin users", field: "mfaEnabled" }, { label: "Auto-Enroll Users", desc: "Start training for new users automatically", field: "autoEnroll" }, { label: "Email Notifications", desc: "Send training reminders to users", field: "emailNotifications" }].map((s, i) => (
          <div key={s.field} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "13px 0", borderBottom: i < 3 ? `1px solid ${P.borderDim}` : "none" }}>
            <div>
              <div style={{ fontSize: 14, color: P.text, fontWeight: 500 }}>{s.label}</div>
              <div style={{ fontSize: 12, color: P.textMut, marginTop: 2 }}>{s.desc}</div>
            </div>
            <Toggle value={settings?.[s.field]} field={s.field} />
          </div>
        ))}
      </div>
    </div>
  );
}
EOF

cat > $WEB/app/App.jsx <<'EOF'
import { useState } from "react";
import { Users, Settings as SettingsIcon, Activity as ActivityIcon } from "lucide-react";
import { P } from "../styles/tokens";
import Sidebar from "../components/layout/Sidebar";
import Topbar from "../components/layout/Topbar";
import DashboardPage from "../pages/Dashboard/DashboardPage";
import UsersPage from "../pages/Users/UsersPage";
import SettingsPage from "../pages/Settings/SettingsPage";

const NAV = [
  { id: "dashboard", label: "Dashboard", icon: ActivityIcon },
  { id: "users", label: "Users", icon: Users },
  { id: "settings", label: "Settings", icon: SettingsIcon },
];

export default function App() {
  const [page, setPage] = useState("dashboard");
  const [search, setSearch] = useState("");
  const [collapsed, setCollapsed] = useState(false);

  const title = NAV.find((n) => n.id === page)?.label ?? "";

  return (
    <div style={{ display: "flex", height: "100vh", width: "100vw", background: P.bg, color: P.text, fontFamily: "'DM Sans','Segoe UI',sans-serif", fontSize: 14, overflow: "hidden" }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
      <style>{`@keyframes spin { to { transform: rotate(360deg) } } * { box-sizing: border-box; }`}</style>

      <Sidebar page={page} setPage={setPage} collapsed={collapsed} setCollapsed={setCollapsed} nav={NAV} />

      <main style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        <Topbar title={title} search={search} setSearch={setSearch} />

        <div style={{ flex: 1, overflow: "auto", padding: 28 }}>
          {page === "dashboard" && <DashboardPage />}
          {page === "users" && <UsersPage searchQuery={search} />}
          {page === "settings" && <SettingsPage />}
        </div>
      </main>
    </div>
  );
}
EOF

# Update entry to new App
sed -i 's/import App from "\.\/App"/import App from "\.\/app\/App"/' $WEB/main.tsx

# Backup legacy App
if [ -f $WEB/App.jsx ]; then mv $WEB/App.jsx $WEB/App.legacy.jsx; fi

# Add lucide-react to package.json
node - <<'NODE'
const fs = require('fs');
const pth = '/mnt/data/work/apps/web/package.json';
const pkg = JSON.parse(fs.readFileSync(pth,'utf8'));
pkg.dependencies = pkg.dependencies || {};
pkg.dependencies['lucide-react'] = pkg.dependencies['lucide-react'] || '^0.469.0';
fs.writeFileSync(pth, JSON.stringify(pkg,null,2));
NODE


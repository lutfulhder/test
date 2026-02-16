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

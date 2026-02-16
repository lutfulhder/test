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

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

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

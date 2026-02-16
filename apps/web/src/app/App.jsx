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

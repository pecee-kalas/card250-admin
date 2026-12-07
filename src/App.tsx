import { useEffect, useState } from "react";
import {
  BrowserRouter,
  Navigate,
  Outlet,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";

import Sidebar from "./components/Sidebar";
import Login from "./pages/Login";
import Overview from "./pages/Overview";
import Matches from "./pages/Matches";
import MatchDetail from "./pages/MatchDetail";
import Installations from "./pages/Installations";
import Sync from "./pages/Sync";
import SystemHealth from "./pages/SystemHealth";
import LiveOperations from "./pages/LiveOperations";
import Feedback from "./pages/Feedback";
import Unavailable from "./pages/Unavailable";
import ApplicationManagement from "./pages/ApplicationManagement";
import {
  isAdminAuthenticated,
  logout,
  subscribeToAuthChanges,
} from "./api";

export default function App() {
  const [authenticated, setAuthenticated] = useState(isAdminAuthenticated);
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(
    () => subscribeToAuthChanges(setAuthenticated),
    [],
  );

  function handleLogout() {
    logout();
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={
            authenticated ? (
              <Navigate to="/" replace />
            ) : (
              <Login onAuthenticated={() => setAuthenticated(true)} />
            )
          }
        />
        <Route element={<RequireAuthentication authenticated={authenticated} />}>
          <Route
            element={
              <div className={`app-shell theme-${theme}${collapsed ? " menu-collapsed" : ""}`}>
                <Sidebar
                  collapsed={collapsed}
                  mobileOpen={mobileOpen}
                  onToggle={() => setCollapsed((value) => !value)}
                  onClose={() => setMobileOpen(false)}
                  onLogout={handleLogout}
                  theme={theme}
                  onToggleTheme={() =>
                    setTheme((value) => value === "light" ? "dark" : "light")
                  }
                />
                <main className="content">
                  <button
                    className="mobile-menu-button"
                    onClick={() => setMobileOpen(true)}
                    type="button"
                    aria-label="Open navigation"
                  >
                    Menu
                  </button>
                  <Outlet />
                </main>
              </div>
            }
          >
            <Route path="/" element={<Overview />} />
            <Route path="/matches" element={<Matches />} />
            <Route path="/matches/:id" element={<MatchDetail />} />
            <Route path="/installations" element={<Installations />} />
            <Route path="/sync" element={<Sync />} />
            <Route path="/system" element={<SystemHealth />} />
            <Route path="/health" element={<Navigate to="/system" replace />} />
            <Route path="/players" element={<Unavailable title="Player directory" description="Player profile, device associations and lifetime statistics are not exposed by the current admin API." />} />
            <Route path="/intelligence" element={<Unavailable title="Intelligence" description="Easy and Medium bots are available in the online backend. Hard and Super are research policies without a production inference adapter, versioned service capability, or validation gate; they cannot be activated here." />} />
            <Route path="/sessions" element={<Unavailable title="Sessions" description="Session lifecycle and activity records are not currently available from the backend." />} />
            <Route path="/live-operations" element={<LiveOperations />} />
            <Route path="/feedback" element={<Feedback />} />
            <Route path="/rooms" element={<Unavailable title="Rooms & matchmaking" description="Room administration and matchmaking endpoints are not available." />} />
            <Route path="/analytics" element={<Unavailable title="Product analytics" description="Historical event and cohort APIs are not available; no analytics are estimated." />} />
            <Route path="/configuration" element={<Navigate to="/app-management/feature-flags" replace />} />
            <Route path="/announcements" element={<Unavailable title="Announcements" description="Announcement and maintenance APIs are not available." />} />
            <Route path="/administration" element={<Unavailable title="Administration" description="Administrator identities, roles and audit logs are not available in the current single-token backend." />} />
            <Route path="/app-management" element={<Navigate to="/app-management/feature-flags" replace />} />
            <Route path="/app-management/:section" element={<ApplicationManagement />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

function RequireAuthentication({
  authenticated,
}: {
  authenticated: boolean;
}) {
  const location = useLocation();

  if (!authenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
}

import {
  Activity,
  BarChart3,
  Megaphone,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Database,
  Gamepad2,
  LayoutDashboard,
  LogOut,
  ScrollText,
  Radio,
  Rocket,
  Settings,
  Shield,
  Smartphone,
  SlidersHorizontal,
  Users,
  X,
} from "lucide-react";
import { NavLink } from "react-router-dom";

type LinkItem = {
  label: string;
  to?: string;
  icon: typeof LayoutDashboard;
  available?: boolean;
};

const groups: { label: string; links: LinkItem[] }[] = [
  {
    label: "Overview",
    links: [{ label: "Executive overview", to: "/", icon: LayoutDashboard }],
  },
  {
    label: "Users",
    links: [
      { label: "Players", to: "/players", icon: Users, available: false },
      { label: "Installations", to: "/installations", icon: Smartphone },
      { label: "Sessions", to: "/sessions", icon: Activity, available: false },
    ],
  },
  {
    label: "Gaming",
    links: [
      { label: "Matches", to: "/matches", icon: Gamepad2 },
      { label: "Feedback", to: "/feedback", icon: ClipboardList },
      { label: "Live operations", to: "/live-operations", icon: Radio, available: false },
      { label: "Rooms & matchmaking", to: "/rooms", icon: Gamepad2, available: false },
    ],
  },
  {
    label: "Analytics",
    links: [{ label: "Product analytics", to: "/analytics", icon: BarChart3, available: false }],
  },
  {
    label: "Operations",
    links: [
      { label: "Synchronization", to: "/sync", icon: Database },
      { label: "System health", to: "/system", icon: Activity },
    ],
  },
  {
    label: "Application management",
    links: [
      { label: "Feature flags", to: "/app-management/feature-flags", icon: SlidersHorizontal },
      { label: "Game configuration", to: "/app-management/game-configuration", icon: Settings },
      { label: "Multiplayer configuration", to: "/app-management/multiplayer-configuration", icon: Radio },
      { label: "Advertisements", to: "/app-management/advertisements", icon: BarChart3 },
      { label: "Releases and updates", to: "/app-management/releases", icon: Rocket, available: false },
      { label: "Announcements", to: "/app-management/announcements", icon: Megaphone },
      { label: "Maintenance", to: "/app-management/maintenance", icon: Shield },
      { label: "Configuration history", to: "/app-management/configuration-history", icon: ClipboardList },
      { label: "Audit logs", to: "/app-management/audit-logs", icon: ScrollText },
    ],
  },
];

export default function Sidebar({
  collapsed = false,
  mobileOpen = false,
  onToggle = () => undefined,
  onClose = () => undefined,
  onLogout = () => undefined,
  theme = "light",
  onToggleTheme = () => undefined,
}: {
  collapsed?: boolean;
  mobileOpen?: boolean;
  onToggle?: () => void;
  onClose?: () => void;
  onLogout?: () => void;
  theme?: "light" | "dark";
  onToggleTheme?: () => void;
}) {
  return (
    <>
      {mobileOpen && (
        <button
          aria-label="Close navigation"
          className="sidebar-backdrop"
          onClick={onClose}
          type="button"
        />
      )}
      <aside
        className={`sidebar${collapsed ? " sidebar-collapsed" : ""}${mobileOpen ? " sidebar-mobile-open" : ""}`}
        aria-label="Main navigation"
      >
        <div className="sidebar-brand">
          <div className="brand-mark">250</div>
          {!collapsed && (
            <div className="brand-copy">
              <strong>Card250</strong>
              <span>Operations console</span>
            </div>
          )}
          <button
            className="sidebar-close"
            onClick={onClose}
            aria-label="Close navigation"
            type="button"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav">
          {groups.map((group) => (
            <section className="nav-group" key={group.label}>
              {!collapsed && <h2 className="nav-heading">{group.label}</h2>}
              {group.links.map(({ label, to, icon: Icon, available }) =>
                to ? (
                  <NavLink
                    key={label}
                    to={to}
                    end={to === "/"}
                    onClick={onClose}
                    title={collapsed ? label : undefined}
                    className={({ isActive }) =>
                      `nav-link${isActive ? " active" : ""}${available === false ? " nav-link-unavailable" : ""}`
                    }
                  >
                    <Icon size={17} />
                    {!collapsed && <span>{label}</span>}
                  </NavLink>
                ) : (
                  <div
                    className="nav-link nav-link-unavailable"
                    key={label}
                    title={`${label} — not configured`}
                    aria-label={`${label}, not configured`}
                  >
                    <Icon size={17} />
                    {!collapsed && (
                      <>
                        <span>{label}</span>
                        {available === false && <small>Later</small>}
                      </>
                    )}
                  </div>
                ),
              )}
            </section>
          ))}
        </nav>

        <div className="sidebar-footer">
          <button
            className="sidebar-action"
            onClick={onToggleTheme}
            type="button"
            title={collapsed ? `Switch to ${theme === "light" ? "dark" : "light"} theme` : undefined}
          >
            <span className="theme-indicator" />
            {!collapsed && (
              <span>{theme === "light" ? "Light theme" : "Dark theme"}</span>
            )}
          </button>
          <button
            className="sidebar-action"
            onClick={onLogout}
            type="button"
            title={collapsed ? "Sign out" : undefined}
          >
            <LogOut size={17} />
            {!collapsed && <span>Sign out</span>}
          </button>
          <button
            className="sidebar-collapse"
            onClick={onToggle}
            type="button"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <ChevronRight size={17} /> : <ChevronLeft size={17} />}
            {!collapsed && <span>Collapse menu</span>}
          </button>
        </div>
      </aside>
    </>
  );
}

import {
  Activity,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Database,
  Gamepad2,
  LayoutDashboard,
  LogOut,
  ScrollText,
  Settings,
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
  { label: "Control plane", links: [
    { label: "Overview", to: "/", icon: LayoutDashboard },
    { label: "Feature Controls", to: "/app-management/feature-flags", icon: SlidersHorizontal },
    { label: "Players", to: "/installations", icon: Users },
    { label: "Games & Multiplayer", to: "/live-operations", icon: Gamepad2 },
    { label: "Intelligence", to: "/intelligence", icon: Settings, available: false },
    { label: "Synchronization & Data", to: "/sync", icon: Database },
    { label: "Feedback", to: "/feedback", icon: ClipboardList },
    { label: "Monetization", to: "/app-management/advertisements", icon: BarChart3 },
    { label: "Infrastructure", to: "/system", icon: Activity },
    { label: "Audit & Releases", to: "/app-management/configuration-history", icon: ScrollText },
  ] },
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

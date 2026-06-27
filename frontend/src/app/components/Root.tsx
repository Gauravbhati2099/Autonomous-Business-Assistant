import { Outlet, Link, useLocation, useNavigate } from "react-router";
import {
  MessageSquare,
  Brain,
  Database,
  FileText,
  Activity,
  LayoutDashboard,
  Menu,
  X,
  Bell,
  Moon,
  Sun,
  LogOut,
  Settings,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useState, useEffect } from "react";
import { useApp } from "../context/AppContext";
import { ErrorModal } from "./ErrorModal";
import { NotificationsPanel } from "./NotificationsPanel";

const navigation = [
  { name: "Dashboard", path: "/", icon: LayoutDashboard },
  { name: "Chat Interface", path: "/chat", icon: MessageSquare },
  { name: "Memory", path: "/memory", icon: Brain },
  { name: "MongoDB Queries", path: "/queries", icon: Database },
  { name: "Documents", path: "/documents", icon: FileText },
  { name: "Monitoring", path: "/monitoring", icon: Activity },
];

export function Root() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout, darkMode, toggleDarkMode, unreadCount } = useApp();

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!user) navigate("/login", { replace: true });
  }, [user, navigate]);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  if (!user) return null;

  const isActive = (path: string) =>
    path === "/" ? location.pathname === "/" : location.pathname.startsWith(path);

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-950 overflow-hidden">
      {/* ── Mobile overlay ── */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* ── Sidebar ── */}
      <aside
        className={`
          fixed lg:static inset-y-0 left-0 z-50 flex flex-col
          bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800
          transition-all duration-300 ease-in-out
          ${mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
          ${sidebarCollapsed ? "lg:w-[68px]" : "lg:w-64"}
          w-64
        `}
      >
        {/* Sidebar header */}
        <div className="flex items-center justify-between h-16 px-4 border-b border-gray-200 dark:border-gray-800 flex-shrink-0">
          <div className={`flex items-center gap-2.5 ${sidebarCollapsed ? "lg:hidden" : ""}`}>
            <div className="w-8 h-8 flex-shrink-0 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center shadow-sm">
              <Brain className="w-5 h-5 text-white" />
            </div>
            <span className="text-base font-semibold text-gray-900 dark:text-gray-100 whitespace-nowrap">
              PWS Assistant
            </span>
          </div>

          {/* Collapsed icon-only logo */}
          {sidebarCollapsed && (
            <div className="hidden lg:flex w-full items-center justify-center">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center shadow-sm">
                <Brain className="w-5 h-5 text-white" />
              </div>
            </div>
          )}

          {/* Close button — mobile */}
          <button
            onClick={() => setMobileOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Collapse button — desktop */}
          <button
            onClick={() => setSidebarCollapsed((v) => !v)}
            className={`hidden lg:flex p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors ${sidebarCollapsed ? "absolute right-2" : ""}`}
          >
            {sidebarCollapsed ? (
              <ChevronRight className="w-4 h-4" />
            ) : (
              <ChevronLeft className="w-4 h-4" />
            )}
          </button>
        </div>

        {/* Nav links */}
        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {navigation.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                title={sidebarCollapsed ? item.name : undefined}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors group relative
                  ${active
                    ? "bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400"
                    : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-gray-200"
                  }`}
              >
                <Icon className={`w-5 h-5 flex-shrink-0 ${active ? "text-blue-600 dark:text-blue-400" : ""}`} />
                <span className={`text-sm font-medium whitespace-nowrap ${sidebarCollapsed ? "lg:hidden" : ""}`}>
                  {item.name}
                </span>
                {active && (
                  <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 bg-blue-600 dark:bg-blue-400 rounded-r-full" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Sidebar footer */}
        <div className="flex-shrink-0 border-t border-gray-200 dark:border-gray-800 p-3 space-y-1">
          {/* Dark mode toggle */}
          <button
            onClick={toggleDarkMode}
            title={sidebarCollapsed ? (darkMode ? "Light mode" : "Dark mode") : undefined}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-gray-200 transition-colors"
          >
            {darkMode ? (
              <Sun className="w-5 h-5 flex-shrink-0 text-yellow-500" />
            ) : (
              <Moon className="w-5 h-5 flex-shrink-0" />
            )}
            <span className={`text-sm font-medium ${sidebarCollapsed ? "lg:hidden" : ""}`}>
              {darkMode ? "Light mode" : "Dark mode"}
            </span>
          </button>

          {/* Settings */}
          <div className="relative">
            <button
              onClick={() => setSettingsOpen((v) => !v)}
              title={sidebarCollapsed ? "Settings" : undefined}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-gray-200 transition-colors"
            >
              <Settings className="w-5 h-5 flex-shrink-0" />
              <span className={`text-sm font-medium ${sidebarCollapsed ? "lg:hidden" : ""}`}>Settings</span>
            </button>

            {settingsOpen && (
              <div className="absolute bottom-full left-0 right-0 mb-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-lg p-2 space-y-1">
                <div className="px-3 py-2 text-xs text-gray-500 dark:text-gray-400 border-b border-gray-100 dark:border-gray-700 mb-1">
                  Preferences
                </div>
                <button
                  onClick={() => { toggleDarkMode(); setSettingsOpen(false); }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                >
                  {darkMode ? <Sun className="w-4 h-4 text-yellow-500" /> : <Moon className="w-4 h-4" />}
                  {darkMode ? "Switch to Light" : "Switch to Dark"}
                </button>
              </div>
            )}
          </div>

          {/* User profile */}
          <div className="flex items-center gap-3 px-3 py-2.5">
            <div className="w-8 h-8 flex-shrink-0 bg-gradient-to-br from-green-400 to-blue-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
              A
            </div>
            <div className={`flex-1 min-w-0 ${sidebarCollapsed ? "lg:hidden" : ""}`}>
              <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">{user.name}</p>
              <p className="text-xs text-gray-500 dark:text-gray-500 truncate">{user.email}</p>
            </div>
            <button
              onClick={handleLogout}
              title="Sign out"
              className={`p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors ${sidebarCollapsed ? "lg:ml-auto" : ""}`}
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* ── Main area ── */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="flex items-center justify-between h-16 px-4 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 flex-shrink-0">
          {/* Hamburger */}
          <button
            onClick={() => setMobileOpen(true)}
            className="lg:hidden p-2 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            aria-label="Open sidebar"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Desktop hamburger (always visible) */}
          <button
            onClick={() => setSidebarCollapsed((v) => !v)}
            className="hidden lg:flex p-2 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            aria-label="Toggle sidebar"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Page title area */}
          <div className="flex-1 px-4 hidden sm:block">
            <h2 className="text-sm font-medium text-gray-500 dark:text-gray-400">
              {navigation.find((n) => isActive(n.path))?.name ?? "PWS Assistant"}
            </h2>
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-2">
            {/* Dark mode quick toggle */}
            <button
              onClick={toggleDarkMode}
              className="p-2 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              aria-label="Toggle dark mode"
            >
              {darkMode ? <Sun className="w-5 h-5 text-yellow-500" /> : <Moon className="w-5 h-5" />}
            </button>

            {/* Notifications */}
            <button
              onClick={() => setNotifOpen((v) => !v)}
              className="relative p-2 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              aria-label="Notifications"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 text-[10px] font-bold bg-blue-600 text-white rounded-full flex items-center justify-center">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </button>

            {/* Avatar */}
            <div className="w-8 h-8 bg-gradient-to-br from-green-400 to-blue-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
              A
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>

      {/* ── Notifications panel ── */}
      <NotificationsPanel open={notifOpen} onClose={() => setNotifOpen(false)} />

      {/* ── Critical error modal ── */}
      <ErrorModal />
    </div>
  );
}

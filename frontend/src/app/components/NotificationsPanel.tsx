import { X, Bell, CheckCheck, Trash2, Info, AlertTriangle, AlertCircle } from "lucide-react";
import { useApp, AppNotification, NotificationLevel } from "../context/AppContext";

function timeAgo(date: Date): string {
  const secs = Math.floor((Date.now() - date.getTime()) / 1000);
  if (secs < 60) return "just now";
  const mins = Math.floor(secs / 60);
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

const levelConfig: Record<NotificationLevel, { icon: typeof Info; bg: string; text: string; dot: string }> = {
  info: {
    icon: Info,
    bg: "bg-blue-100 dark:bg-blue-950/60",
    text: "text-blue-600 dark:text-blue-400",
    dot: "bg-blue-500",
  },
  warning: {
    icon: AlertTriangle,
    bg: "bg-yellow-100 dark:bg-yellow-950/60",
    text: "text-yellow-600 dark:text-yellow-400",
    dot: "bg-yellow-500",
  },
  error: {
    icon: AlertCircle,
    bg: "bg-red-100 dark:bg-red-950/60",
    text: "text-red-600 dark:text-red-400",
    dot: "bg-red-500",
  },
};

function NotificationItem({ n }: { n: AppNotification }) {
  const { markRead } = useApp();
  const cfg = levelConfig[n.level];
  const Icon = cfg.icon;

  return (
    <button
      onClick={() => markRead(n.id)}
      className={`w-full text-left flex items-start gap-3 p-3 rounded-xl transition-colors hover:bg-gray-100 dark:hover:bg-gray-800 ${
        n.read ? "opacity-60" : ""
      }`}
    >
      <div className={`flex-shrink-0 w-8 h-8 rounded-lg ${cfg.bg} flex items-center justify-center`}>
        <Icon className={`w-4 h-4 ${cfg.text}`} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <p className="text-sm font-medium text-gray-900 dark:text-gray-100 leading-tight">
            {n.title}
          </p>
          {!n.read && (
            <span className={`flex-shrink-0 mt-1 w-2 h-2 rounded-full ${cfg.dot}`} />
          )}
        </div>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 leading-relaxed">
          {n.message}
        </p>
        <p className="text-xs text-gray-400 dark:text-gray-600 mt-1">{timeAgo(n.timestamp)}</p>
      </div>
    </button>
  );
}

interface NotificationsPanelProps {
  open: boolean;
  onClose: () => void;
}

export function NotificationsPanel({ open, onClose }: NotificationsPanelProps) {
  const { notifications, markAllRead, clearNotifications, unreadCount } = useApp();

  if (!open) return null;

  const grouped = {
    error: notifications.filter((n) => n.level === "error"),
    warning: notifications.filter((n) => n.level === "warning"),
    info: notifications.filter((n) => n.level === "info"),
  };

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 z-40 bg-black/30 backdrop-blur-[2px] lg:hidden" onClick={onClose} />

      {/* Panel */}
      <div className="fixed right-0 top-0 h-full w-80 z-50 bg-white dark:bg-gray-900 border-l border-gray-200 dark:border-gray-800 flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-4 border-b border-gray-200 dark:border-gray-800">
          <div className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-gray-700 dark:text-gray-300" />
            <span className="font-semibold text-gray-900 dark:text-gray-100">Notifications</span>
            {unreadCount > 0 && (
              <span className="px-1.5 py-0.5 text-xs font-bold bg-blue-600 text-white rounded-full">
                {unreadCount}
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Actions */}
        {notifications.length > 0 && (
          <div className="flex items-center gap-2 px-4 py-2 border-b border-gray-100 dark:border-gray-800">
            <button
              onClick={markAllRead}
              className="flex items-center gap-1.5 text-xs text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors"
            >
              <CheckCheck className="w-3.5 h-3.5" />
              Mark all read
            </button>
            <span className="text-gray-300 dark:text-gray-700">·</span>
            <button
              onClick={clearNotifications}
              className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear all
            </button>
          </div>
        )}

        {/* List */}
        <div className="flex-1 overflow-y-auto p-3 space-y-1">
          {notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48 text-center">
              <Bell className="w-10 h-10 text-gray-300 dark:text-gray-700 mb-2" />
              <p className="text-sm text-gray-500 dark:text-gray-500">No notifications</p>
            </div>
          ) : (
            <>
              {grouped.error.length > 0 && (
                <div>
                  <p className="px-3 py-1 text-xs font-semibold text-red-600 dark:text-red-400 uppercase tracking-wide">Errors</p>
                  {grouped.error.map((n) => <NotificationItem key={n.id} n={n} />)}
                </div>
              )}
              {grouped.warning.length > 0 && (
                <div>
                  <p className="px-3 py-1 text-xs font-semibold text-yellow-600 dark:text-yellow-400 uppercase tracking-wide">Warnings</p>
                  {grouped.warning.map((n) => <NotificationItem key={n.id} n={n} />)}
                </div>
              )}
              {grouped.info.length > 0 && (
                <div>
                  <p className="px-3 py-1 text-xs font-semibold text-blue-600 dark:text-blue-400 uppercase tracking-wide">Info</p>
                  {grouped.info.map((n) => <NotificationItem key={n.id} n={n} />)}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
}

import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from "react";

export type NotificationLevel = "info" | "warning" | "error";

export interface AppNotification {
  id: string;
  level: NotificationLevel;
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
}

export interface CriticalError {
  title: string;
  message: string;
  detail?: string;
}

interface User {
  email: string;
  name: string;
}

interface AppContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<{ success: boolean; fieldError?: string; criticalError?: string }>;
  logout: () => void;
  darkMode: boolean;
  toggleDarkMode: () => void;
  notifications: AppNotification[];
  unreadCount: number;
  addNotification: (n: Omit<AppNotification, "id" | "timestamp" | "read">) => void;
  markRead: (id: string) => void;
  markAllRead: () => void;
  clearNotifications: () => void;
  criticalError: CriticalError | null;
  showCriticalError: (error: CriticalError) => void;
  dismissCriticalError: () => void;
}

const AppContext = createContext<AppContextType | null>(null);

const ADMIN_EMAIL = "admin@onepws.com";
const ADMIN_PASSWORD = "12345";

const SEED_NOTIFICATIONS: AppNotification[] = [
  {
    id: "seed-1",
    level: "info",
    title: "Platform Initialized",
    message: "PWS Intelligent Assistant Platform started successfully. All services are healthy.",
    timestamp: new Date(Date.now() - 5 * 60 * 1000),
    read: false,
  },
  {
    id: "seed-2",
    level: "warning",
    title: "Slow Query Detected",
    message: "MongoDB query on catalog.find() took 89ms — above the 50ms threshold.",
    timestamp: new Date(Date.now() - 12 * 60 * 1000),
    read: false,
  },
  {
    id: "seed-3",
    level: "error",
    title: "Document Generation Failed",
    message: "Template not found for document request #4821. Workflow marked as failed.",
    timestamp: new Date(Date.now() - 25 * 60 * 1000),
    read: true,
  },
];

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [darkMode, setDarkMode] = useState(false);
  const [notifications, setNotifications] = useState<AppNotification[]>(SEED_NOTIFICATIONS);
  const [criticalError, setCriticalError] = useState<CriticalError | null>(null);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [darkMode]);

  const addNotification = useCallback((n: Omit<AppNotification, "id" | "timestamp" | "read">) => {
    setNotifications((prev) => [
      { ...n, id: Math.random().toString(36).slice(2), timestamp: new Date(), read: false },
      ...prev,
    ]);
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      // Simulate network latency
      await new Promise((r) => setTimeout(r, 700));

      // Critical: completely wrong domain / server error simulation
      if (!email.includes("@")) {
        return { success: false, criticalError: "Invalid request format. The authentication service rejected the payload." };
      }

      // Field-level: wrong email
      if (email !== ADMIN_EMAIL) {
        return { success: false, fieldError: "No account found with that email address." };
      }

      // Field-level: wrong password
      if (password !== ADMIN_PASSWORD) {
        addNotification({ level: "warning", title: "Failed Login Attempt", message: `Failed login attempt for ${email}.` });
        return { success: false, fieldError: "Incorrect password. Please try again." };
      }

      setUser({ email, name: "Admin" });
      addNotification({ level: "info", title: "Login Successful", message: `Session started for ${email}.` });
      return { success: true };
    },
    [addNotification]
  );

  const logout = useCallback(() => {
    setUser(null);
  }, []);

  const toggleDarkMode = useCallback(() => setDarkMode((v) => !v), []);

  const markRead = useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  const markAllRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const clearNotifications = useCallback(() => setNotifications([]), []);

  const showCriticalError = useCallback((error: CriticalError) => setCriticalError(error), []);
  const dismissCriticalError = useCallback(() => setCriticalError(null), []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <AppContext.Provider
      value={{
        user, login, logout,
        darkMode, toggleDarkMode,
        notifications, unreadCount, addNotification, markRead, markAllRead, clearNotifications,
        criticalError, showCriticalError, dismissCriticalError,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}

import {
  Activity,
  Bot,
  Brain,
  Database,
  FileText,
  Settings,
  type LucideIcon,
} from "lucide-react";

export type NavigationItem = {
  label: string;
  to: string;
  icon: LucideIcon;
};

export type NavigationGroup = {
  title: string;
  items: NavigationItem[];
};

export const navigation: NavigationGroup[] = [
  {
    title: "Workspace",
    items: [
      {
        label: "Assistant",
        to: "/",
        icon: Bot,
      },
      {
        label: "Documents",
        to: "/documents",
        icon: FileText,
      },
      {
        label: "Memory",
        to: "/memory",
        icon: Brain,
      },
    ],
  },
  {
    title: "Operations",
    items: [
      {
        label: "Database",
        to: "/database",
        icon: Database,
      },
      {
        label: "Monitoring",
        to: "/monitoring",
        icon: Activity,
      },
    ],
  },
  {
    title: "System",
    items: [
      {
        label: "Settings",
        to: "/settings",
        icon: Settings,
      },
    ],
  },
];
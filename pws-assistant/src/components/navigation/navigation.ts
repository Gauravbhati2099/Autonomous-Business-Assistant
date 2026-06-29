import {
  Activity,
  Bot,
  Brain,
  Database,
  FileText,
  type LucideIcon,
} from "lucide-react";

/* -------------------------------------------------------------------------- */
/*                               Navigation IDs                               */
/* -------------------------------------------------------------------------- */

export type NavigationId =
  | "assistant"
  | "documents"
  | "memory"
  | "database"
  | "monitoring";

/* -------------------------------------------------------------------------- */
/*                              Navigation Types                              */
/* -------------------------------------------------------------------------- */

export type NavigationItem = {
  id: NavigationId;

  label: string;

  to: string;

  icon: LucideIcon;
};

export type NavigationGroup = {
  id: string;

  title: string;

  items: NavigationItem[];
};

/* -------------------------------------------------------------------------- */
/*                             Navigation Config                              */
/* -------------------------------------------------------------------------- */

export const navigation: NavigationGroup[] = [
  {
    id: "workspace",

    title: "Workspace",

    items: [
      {
        id: "assistant",
        label: "Assistant",
        to: "/",
        icon: Bot,
      },
      {
        id: "documents",
        label: "Documents",
        to: "/documents",
        icon: FileText,
      },
      {
        id: "memory",
        label: "Memory",
        to: "/memory",
        icon: Brain,
      },
    ],
  },

  {
    id: "operations",

    title: "Operations",

    items: [
      {
        id: "database",
        label: "Database",
        to: "/database",
        icon: Database,
      },
      {
        id: "monitoring",
        label: "Monitoring",
        to: "/monitoring",
        icon: Activity,
      },
    ],
  },
];
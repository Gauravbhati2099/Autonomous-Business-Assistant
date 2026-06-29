import {
  Bot,
  Brain,
  FileText,
  Database,
  Activity,
  Settings,
} from "lucide-react";

export const navigation = [
  {
    label: "Assistant",
    icon: Bot,
    path: "/",
  },
  {
    label: "Memory",
    icon: Brain,
    path: "/memory",
  },
  {
    label: "Documents",
    icon: FileText,
    path: "/documents",
  },
  {
    label: "Database",
    icon: Database,
    path: "/database",
  },
  {
    label: "Monitoring",
    icon: Activity,
    path: "/monitoring",
  },
  {
    label: "Settings",
    icon: Settings,
    path: "/settings",
  },
];
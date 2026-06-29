import { createBrowserRouter } from "react-router-dom";

import AppShell from "../../components/layout/AppShell";

import AssistantPage from "../../features/assistant/AssistantPage";
import DocumentPage from "../../features/documents/DocumentsPage";
import MemoryPage from "../../features/memory/MemoryPage";
import MonitoringPage from "../../features/monitoring/MonitoringPage";
import SettingsPage from "../../features/settings/SettingsPage";
import DataBasePage from "../../features/database/DatabasePage";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <AppShell />,
    children: [
      {
        index: true,
        element: <AssistantPage />,
      },
      {
        path: "documents",
        element: <DocumentPage />,
      },
      {
        path: "memory",
        element: <MemoryPage />,
      },
      {
        path: "monitoring",
        element: <MonitoringPage />,
      },
      {
        path: "settings",
        element: <SettingsPage />,
      },
            {
        path: "database",
        element: <DataBasePage />,
      },
    ],
  },
]);
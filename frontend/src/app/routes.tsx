import { createBrowserRouter } from "react-router";
import { Root } from "./components/Root";
import { Login } from "./components/Login";
import { Dashboard } from "./components/Dashboard";
import { ChatInterface } from "./components/ChatInterface";
import { MemoryManagement } from "./components/MemoryManagement";
import { MongoQueries } from "./components/MongoQueries";
import { DocumentWorkflows } from "./components/DocumentWorkflows";
import { SystemMonitoring } from "./components/SystemMonitoring";
import { NotFound } from "./components/NotFound";

export const router = createBrowserRouter([
  {
    path: "/login",
    Component: Login,
  },
  {
    path: "/",
    Component: Root,
    children: [
      { index: true, Component: Dashboard },
      { path: "chat", Component: ChatInterface },
      { path: "memory", Component: MemoryManagement },
      { path: "queries", Component: MongoQueries },
      { path: "documents", Component: DocumentWorkflows },
      { path: "monitoring", Component: SystemMonitoring },
      { path: "*", Component: NotFound },
    ],
  },
]);

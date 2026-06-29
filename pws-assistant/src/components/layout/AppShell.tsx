import { Outlet } from "react-router-dom";

import Sidebar from "../navigation/Sidebar";

export default function AppShell() {
  return (
    <div className="flex h-screen w-screen">
      <Sidebar />

      <main className="flex-1 overflow-auto p-8">
        <Outlet />
      </main>
    </div>
  );
}
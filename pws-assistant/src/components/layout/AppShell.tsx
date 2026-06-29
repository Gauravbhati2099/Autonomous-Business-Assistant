import { Outlet } from "react-router-dom";

import Sidebar from "../navigation/Sidebar";

export default function AppShell() {
  return (
    <div className="flex min-h-screen bg-zinc-950">
      <Sidebar />

      <main className="min-w-0 flex-1 overflow-auto bg-zinc-900 p-10 text-white">
        <Outlet />
      </main>
    </div>
  );
}
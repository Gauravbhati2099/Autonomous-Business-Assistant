import Sidebar from "../navigation/Sidebar";

export default function AppShell() {
  return (
    <div className="flex h-screen w-screen">
      <Sidebar />

      <main className="flex-1 overflow-hidden p-8">
        Workspace
      </main>
    </div>
  );
}
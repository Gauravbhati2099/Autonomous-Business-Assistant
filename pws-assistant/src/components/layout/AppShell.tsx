import Sidebar from "../navigation/Sidebar";
import Topbar from "../navigation/Topbar";

export default function AppShell() {
  return (
    <div className="flex h-screen">
      <Sidebar />

      <div className="flex flex-1 flex-col">
        <Topbar />

        <main className="flex-1 p-6">
          Workspace
        </main>
      </div>
    </div>
  );
}
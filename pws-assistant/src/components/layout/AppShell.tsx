import Sidebar from "../navigation/Sidebar";
import Topbar from "../navigation/Topbar";

export default function AppShell() {
  return (
    <>
      <Topbar />

      <Sidebar />

      <main>
        Workspace
      </main>
    </>
  );
}
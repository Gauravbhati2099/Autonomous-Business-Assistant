import SidebarToggle from "./SidebarToggle";
import { useSidebar } from "../../hooks/useSidebar";

export default function SidebarBrand() {
  const { collapsed } = useSidebar();

  return (
    <div className="border-b border-zinc-800 p-4">
      {/* Toggle */}
      <div
        className={`mb-4 flex ${
          collapsed ? "justify-center" : "justify-end"
        }`}
      >
        <SidebarToggle />
      </div>

      {/* Brand */}
      <div
        className={`flex items-center ${
          collapsed ? "justify-center" : "gap-3"
        }`}
      >
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 font-bold text-white">
          PW
        </div>

        {!collapsed && (
          <div>
            <h1 className="text-lg font-semibold text-white">
              PWS
            </h1>

            <p className="text-sm text-zinc-400">
              AI Workspace
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
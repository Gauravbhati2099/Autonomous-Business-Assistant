import SidebarToggle from "./SidebarToggle";

import { useSidebar } from "../../hooks/useSidebar";

export default function SidebarBrand() {
  const { collapsed } = useSidebar();

  return (
    <div className="border-b border-zinc-800 p-5">
      {collapsed ? (
        <div className="flex flex-col items-center gap-5">
          <SidebarToggle />

          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 font-bold text-white">
            PW
          </div>
        </div>
      ) : (
        <>
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 font-bold text-white">
                PW
              </div>

              <div>
                <h1 className="text-lg font-semibold text-white">
                  PWS
                </h1>

                <p className="text-sm text-zinc-400">
                  AI Workspace
                </p>
              </div>
            </div>

            <SidebarToggle />
          </div>
        </>
      )}
    </div>
  );
}
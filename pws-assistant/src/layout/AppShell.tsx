import { Menu } from "lucide-react";
import { Outlet } from "react-router-dom";

import Sidebar from "../components/navigation/Sidebar";

import { useBreakpoint } from "../hooks/useBreakpoint";
import { useSidebar } from "../hooks/useSidebar";

import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "../components/ui/sheet";

export default function AppShell() {
  const { isMobile } = useBreakpoint();

  const {
    mobileOpen,
    openMobile,
    closeMobile,
  } = useSidebar();

  return (
    <div className="flex min-h-screen bg-zinc-950">
      {!isMobile && <Sidebar />}

      {isMobile && (
        <>
          <header
            className="
              fixed
              inset-x-0
              top-0
              z-40
              flex
              h-16
              items-center
              border-b
              border-zinc-800
              bg-zinc-950
              px-4
            "
          >
            <Sheet
              open={mobileOpen}
              onOpenChange={(open) =>
                open
                  ? openMobile()
                  : closeMobile()
              }
            >
              <SheetTrigger
                render={
                  <button
                    className="
                      rounded-lg
                      p-2
                      text-zinc-400
                      hover:bg-zinc-900
                      hover:text-white
                    "
                  />
                }
              >
                <Menu className="h-5 w-5" />
              </SheetTrigger>

              <SheetContent
                side="left"
                className="w-72 p-0"
              >
                <Sidebar />
              </SheetContent>
            </Sheet>

            <h1 className="ml-4 text-lg font-semibold text-white">
              PWS
            </h1>
          </header>
        </>
      )}

      <main
        className={`
          min-w-0
          flex-1
          overflow-auto
          bg-zinc-900
          text-white
          ${isMobile ? "pt-16 p-6" : "p-10"}
        `}
      >
        <Outlet />
      </main>
    </div>
  );
}
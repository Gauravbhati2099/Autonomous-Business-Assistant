/* Module: Header.jsx. Contains frontend logic. */

import {
  Bug,
  LogOut,
  ServerCrash,
} from "lucide-react";

/* Header. */
export default function Header({
  user,
  developerMode,
  onToggleDeveloperMode,
  onLogout,
}) {
  return (
    <header className="flex min-h-20 items-center justify-between gap-4 bg-[#07111f] px-4 py-4 md:px-6">
      <div>
        <h1 className="text-xl font-semibold text-[#f5fbff] md:text-2xl">
          Chat Console
        </h1>

        <p className="mt-1 flex items-center gap-2 text-sm text-[#8fb3d4]">
          <ServerCrash size={15} />
          FastAPI backend on localhost:8000
        </p>
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={onToggleDeveloperMode}
          className={`flex h-10 items-center justify-center gap-2 rounded-full border px-3 text-sm transition ${
            developerMode
              ? "border-[#38bdf8] bg-[#38bdf8] text-[#07111f]"
              : "border-[#254266] bg-[#0b1830] text-[#eaf6ff] hover:border-[#7dd3fc]"
          }`}
          title="Toggle developer mode"
        >
          <Bug size={17} />
          <span className="hidden lg:inline">
            Dev
          </span>
        </button>

        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#7dd3fc] bg-[#10213d] text-sm font-semibold text-[#38bdf8]">
            {user.initials}
          </div>

          <div className="hidden sm:block">
            <p className="font-medium text-[#f5fbff]">
              {user.name}
            </p>
            <p className="text-xs text-[#8fb3d4]">
              Mock user
            </p>
          </div>
        </div>

        <button
          onClick={onLogout}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-[#254266] bg-[#0b1830] text-[#eaf6ff] transition hover:border-[#7dd3fc]"
          title="Log out"
        >
          <LogOut size={17} />
        </button>
      </div>
    </header>
  );
}

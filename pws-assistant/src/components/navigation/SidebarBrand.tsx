export default function SidebarBrand() {
  return (
    <div className="border-b border-zinc-800 p-6">
      <div className="flex items-center gap-4">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-lg font-bold text-white shadow-lg">
          PW
        </div>

        <div className="min-w-0">
          <h1 className="truncate text-lg font-semibold text-white">
            PWS
          </h1>

          <p className="text-sm text-zinc-400">
            AI Workspace
          </p>
        </div>
      </div>
    </div>
  );
}
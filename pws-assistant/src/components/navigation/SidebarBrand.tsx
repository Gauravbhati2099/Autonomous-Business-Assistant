export default function SidebarBrand() {
  return (
    <div className="border-b border-zinc-800 px-6 py-6">
      <div className="flex items-center gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600 text-lg font-bold text-white">
          P
        </div>

        <div>
          <h1 className="text-lg font-semibold tracking-tight text-white">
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
import type { CurrentUser } from "../../types/user";
import { useSidebar } from "../../hooks/useSidebar";

type SidebarFooterProps = {
  user: CurrentUser;
};

export default function SidebarFooter({
  user,
}: SidebarFooterProps) {
  const { collapsed } = useSidebar();

  const initials = user.name
    .split(" ")
    .map((name) => name[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="border-t border-zinc-800 p-4">
      <button
        className={`
          flex
          w-full
          items-center
          rounded-xl
          transition-colors
          hover:bg-zinc-900
          ${
            collapsed
              ? "justify-center p-2"
              : "gap-3 p-3"
          }
        `}
      >
        {user.avatar ? (
          <img
            src={user.avatar}
            alt={user.name}
            className="h-10 w-10 rounded-full object-cover"
          />
        ) : (
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-600 font-semibold text-white">
            {initials}
          </div>
        )}

        {!collapsed && (
          <div className="min-w-0 flex-1 text-left">
            <p className="truncate text-sm font-medium text-white">
              {user.name}
            </p>

            <p className="text-xs text-zinc-400">
              {user.role}
            </p>
          </div>
        )}
      </button>
    </div>
  );
}
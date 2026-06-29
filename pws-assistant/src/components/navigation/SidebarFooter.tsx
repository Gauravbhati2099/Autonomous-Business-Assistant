import type { CurrentUser } from "../../types/user";

type SidebarFooterProps = {
  user: CurrentUser;
};

export default function SidebarFooter({
  user,
}: SidebarFooterProps) {
  const initials = user.name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="border-t border-zinc-800 p-4">
      <button
        className="
          flex
          w-full
          items-center
          gap-3
          rounded-xl
          p-3
          transition-colors
          hover:bg-zinc-900
        "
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

        <div className="min-w-0 flex-1 text-left">
          <p className="truncate text-sm font-medium text-white">
            {user.name}
          </p>

          <p className="text-xs text-zinc-400">
            {user.role}
          </p>
        </div>
      </button>
    </div>
  );
}
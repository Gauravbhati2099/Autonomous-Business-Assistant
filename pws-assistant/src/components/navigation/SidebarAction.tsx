import type { LucideIcon } from "lucide-react";

import { useSidebar } from "../../hooks/useSidebar";

type SidebarActionProps = {
  label: string;
  icon: LucideIcon;
  onClick: () => void;
};

export default function SidebarAction({
  label,
  icon: Icon,
  onClick,
}: SidebarActionProps) {
  const { collapsed } = useSidebar();

  return (
    <button
      onClick={onClick}
      className={`
        flex
        w-full
        items-center
        rounded-xl
        px-3
        py-3
        text-sm
        font-medium
        text-zinc-400
        transition-all
        duration-200
        hover:bg-zinc-900
        hover:text-white
        ${
          collapsed
            ? "justify-center"
            : "gap-3"
        }
      `}
    >
      <Icon className="h-5 w-5 shrink-0" />

      {!collapsed && (
        <span>{label}</span>
      )}
    </button>
  );
}
import type { LucideIcon } from "lucide-react";

import { useSidebar } from "../../hooks/useSidebar";

type SidebarButtonProps = {
  icon: LucideIcon;
  label: string;

  active?: boolean;

  onClick?: () => void;

  children?: React.ReactNode;
};

export default function SidebarButton({
  icon: Icon,
  label,
  active = false,
  onClick,
  children,
}: SidebarButtonProps) {
  const { collapsed } = useSidebar();

  return (
    <button
      onClick={onClick}
      className={`
        relative
        flex
        w-full
        items-center
        rounded-xl
        px-3
        py-3
        text-sm
        font-medium
        transition-all
        duration-200
        ${
          collapsed
            ? "justify-center"
            : "gap-3"
        }
        ${
          active
            ? "bg-zinc-800 text-white"
            : "text-zinc-400 hover:bg-zinc-900 hover:text-white"
        }
      `}
    >
      {active && (
        <div className="absolute left-0 h-6 w-1 rounded-r-full bg-blue-500" />
      )}

      <Icon className="h-5 w-5 shrink-0" />

      {!collapsed && (
        <>
          <span className="flex-1 text-left">
            {label}
          </span>

          {children}
        </>
      )}
    </button>
  );
}
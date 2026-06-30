import { NavLink } from "react-router-dom";

import type { NavigationItem } from "./navigation";
import { useSidebar } from "../../hooks/useSidebar";

type SidebarItemProps = {
  item: NavigationItem;
};

export default function SidebarItem({
  item,
}: SidebarItemProps) {
  const { collapsed } = useSidebar();
  const Icon = item.icon;

  return (
    <NavLink to={item.to}>
      {({ isActive }) => (
        <div
          className={`
            relative
            flex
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
              isActive
                ? "bg-zinc-800 text-white"
                : "text-zinc-400 hover:bg-zinc-900 hover:text-white"
            }
          `}
        >
          {isActive && (
            <div className="absolute left-0 h-6 w-1 rounded-r-full bg-blue-500" />
          )}

          <Icon className="h-5 w-5 shrink-0" />

          {!collapsed && (
            <span>{item.label}</span>
          )}
        </div>
      )}
    </NavLink>
  );
}
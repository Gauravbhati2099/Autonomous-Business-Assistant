import { NavLink } from "react-router-dom";

import type { NavigationItem } from "./navigation";

type SidebarItemProps = {
  item: NavigationItem;
};

export default function SidebarItem({
  item,
}: SidebarItemProps) {
  const Icon = item.icon;

  return (
    <NavLink
      to={item.to}
      className={({ isActive }) =>
        `
        flex
        items-center
        gap-3
        rounded-xl
        px-3
        py-3
        text-sm
        font-medium
        transition-all
        duration-200
        ${
          isActive
            ? "bg-zinc-800 text-white shadow-sm"
            : "text-zinc-400 hover:bg-zinc-900 hover:text-white"
        }
      `
      }
    >
      <Icon className="h-5 w-5 shrink-0" />

      <span>{item.label}</span>
    </NavLink>
  );
}
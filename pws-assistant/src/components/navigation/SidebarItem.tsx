import { NavLink } from "react-router-dom";

import type { NavigationItem } from "./navigation";

import NavItemContent from "../primitives/NavItemContent";

type SidebarItemProps = {
  item: NavigationItem;
};

export default function SidebarItem({
  item,
}: SidebarItemProps) {
  return (
    <NavLink
      to={item.to}
      className={({ isActive }) =>
        `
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
          isActive
            ? "bg-zinc-800 text-white"
            : "text-zinc-400 hover:bg-zinc-900 hover:text-white"
        }
      `
      }
    >
      {({ isActive }) => (
        <NavItemContent
          icon={item.icon}
          label={item.label}
          active={isActive}
        />
      )}
    </NavLink>
  );
}
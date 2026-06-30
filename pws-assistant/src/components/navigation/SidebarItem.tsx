import { NavLink } from "react-router-dom";

import type { NavigationItem } from "./navigation";

import SidebarButton from "./SidebarButton";

type SidebarItemProps = {
  item: NavigationItem;
};

export default function SidebarItem({
  item,
}: SidebarItemProps) {
  return (
    <NavLink to={item.to}>
      {({ isActive }) => (
        <SidebarButton
          icon={item.icon}
          label={item.label}
          active={isActive}
        />
      )}
    </NavLink>
  );
}
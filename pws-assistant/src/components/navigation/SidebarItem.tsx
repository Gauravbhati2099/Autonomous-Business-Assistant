import { NavLink } from "react-router-dom";

type SidebarItemProps = {
  label: string;
  to: string;
};

export default function SidebarItem({
  label,
  to,
}: SidebarItemProps) {
  return (
    <NavLink
      to={to}
      className="block rounded-lg px-3 py-2 text-sm font-medium"
    >
      {label}
    </NavLink>
  );
}
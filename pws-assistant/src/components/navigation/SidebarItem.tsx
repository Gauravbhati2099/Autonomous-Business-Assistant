import { NavLink } from "react-router-dom";
import type { LucideIcon } from "lucide-react";

type SidebarItemProps = {
  label: string;
  to: string;
  icon: LucideIcon;
};

export default function SidebarItem({
  label,
  to,
  icon: Icon,
}: SidebarItemProps) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        [
          "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
          isActive
            ? "bg-accent text-accent-foreground"
            : "text-muted-foreground hover:bg-accent hover:text-foreground",
        ].join(" ")
      }
    >
      <Icon className="h-5 w-5 shrink-0" />

      <span>{label}</span>
    </NavLink>
  );
}
import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

import { useSidebar } from "../../hooks/useSidebar";

type NavItemContentProps = {
  icon: LucideIcon;
  label: string;
  active?: boolean;
  children?: ReactNode;
};

export default function NavItemContent({
  icon: Icon,
  label,
  active = false,
  children,
}: NavItemContentProps) {
  const { collapsed } = useSidebar();

  return (
    <>
      {active && (
        <div className="absolute left-0 h-6 w-1 rounded-r-full bg-blue-500" />
      )}

      <Icon className="h-5 w-5 shrink-0" />

      {!collapsed && (
        <>
          <span className="flex-1 truncate text-left">
            {label}
          </span>

          {children}
        </>
      )}
    </>
  );
}
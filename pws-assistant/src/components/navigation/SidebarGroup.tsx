import type { ReactNode } from "react";

type SidebarGroupProps = {
  children: ReactNode;
};

export default function SidebarGroup({
  children,
}: SidebarGroupProps) {
  return (
    <div className="space-y-1">
      {children}
    </div>
  );
}
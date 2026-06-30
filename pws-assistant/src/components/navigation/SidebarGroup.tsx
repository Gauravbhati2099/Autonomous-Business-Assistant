import type { ReactNode } from "react";

import { useSidebar } from "../../hooks/useSidebar";

import SectionTitle from "../primitives/SectionTitle";

type SidebarGroupProps = {
  title: string;
  children: ReactNode;
};

export default function SidebarGroup({
  title,
  children,
}: SidebarGroupProps) {
  const { collapsed } = useSidebar();

  return (
    <section>
      {!collapsed && (
        <SectionTitle>
          {title}
        </SectionTitle>
      )}

      <div className="space-y-1">
        {children}
      </div>
    </section>
  );
}
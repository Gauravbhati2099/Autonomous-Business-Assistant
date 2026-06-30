import type { ReactNode } from "react";
import { useSidebar } from "../../hooks/useSidebar";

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
        <h2 className="mb-3 px-3 text-xs font-semibold uppercase tracking-[0.18em] text-zinc-500">
          {title}
        </h2>
      )}

      <div className="space-y-1">{children}</div>
    </section>
  );
}
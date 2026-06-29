import type { ReactNode } from "react";

type SidebarGroupProps = {
  title: string;
  children: ReactNode;
};

export default function SidebarGroup({
  title,
  children,
}: SidebarGroupProps) {
  return (
    <section className="space-y-2">
      <h2 className="px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        {title}
      </h2>

      <div className="space-y-1">
        {children}
      </div>
    </section>
  );
}
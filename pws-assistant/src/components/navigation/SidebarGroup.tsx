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
    <section>
      <h2
        className="
          mb-3
          px-3
          text-xs
          font-semibold
          uppercase
          tracking-[0.18em]
          text-zinc-500
        "
      >
        {title}
      </h2>

      <div className="space-y-1">
        {children}
      </div>
    </section>
  );
}
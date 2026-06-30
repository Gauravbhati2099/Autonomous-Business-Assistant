import type { ReactNode } from "react";

type SectionTitleProps = {
  children: ReactNode;
};

export default function SectionTitle({
  children,
}: SectionTitleProps) {
  return (
    <h2 className="px-3 pb-2 text-xs font-semibold uppercase tracking-[0.18em] text-zinc-500">
      {children}
    </h2>
  );
}
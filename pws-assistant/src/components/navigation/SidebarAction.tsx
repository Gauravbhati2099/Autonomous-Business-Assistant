import type { LucideIcon } from "lucide-react";

import NavItemContent from "../primitives/NavItemContent";

type SidebarActionProps = {
  label: string;
  icon: LucideIcon;
  onClick: () => void;
};

export default function SidebarAction({
  label,
  icon,
  onClick,
}: SidebarActionProps) {
  return (
    <button
      onClick={onClick}
      className="
        relative
        flex
        w-full
        items-center
        rounded-xl
        px-3
        py-3
        text-sm
        font-medium
        text-zinc-400
        transition-all
        duration-200
        hover:bg-zinc-900
        hover:text-white
      "
    >
      <NavItemContent
        icon={icon}
        label={label}
      />
    </button>
  );
}
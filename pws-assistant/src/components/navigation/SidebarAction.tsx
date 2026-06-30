import type { LucideIcon } from "lucide-react";

import SidebarButton from "./SidebarButton";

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
    <SidebarButton
      label={label}
      icon={icon}
      onClick={onClick}
    />
  );
}
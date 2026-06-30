import {
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";

import { useSidebar } from "../../hooks/useSidebar";

export default function SidebarToggle() {
  const { collapsed, toggle } = useSidebar();

  return (
    <button
      onClick={toggle}
      className="
        rounded-lg
        p-2
        text-zinc-400
        transition-all
        duration-200
        hover:bg-zinc-800
        hover:text-white
      "
    >
      {collapsed ? (
        <PanelLeftOpen size={20} />
      ) : (
        <PanelLeftClose size={20} />
      )}
    </button>
  );
}
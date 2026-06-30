import { useUIStore } from "../app/providers/ui";

export function useSidebar() {
  const collapsed = useUIStore(
    (state) => state.sidebarCollapsed,
  );

  const toggle = useUIStore(
    (state) => state.toggleSidebar,
  );

  return {
    collapsed,
    toggle,
  };
}
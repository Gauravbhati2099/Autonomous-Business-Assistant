import { useUIStore } from "../app/providers/ui";
import { useBreakpoint } from "./useBreakpoint";
export function useSidebar() {
  const collapsed = useUIStore(
    (state) => state.sidebarCollapsed,
  );

  const mobileOpen = useUIStore(
    (state) => state.sidebarMobileOpen,
  );

  const toggle = useUIStore(
    (state) => state.toggleSidebar,
  );

  const openMobile = useUIStore(
    (state) => state.openSidebarMobile,
  );

  const closeMobile = useUIStore(
    (state) => state.closeSidebarMobile,
  );

  const toggleMobile = useUIStore(
    (state) => state.toggleSidebarMobile,
  );
const breakpoint = useBreakpoint();

return {
  collapsed,
  mobileOpen,

  toggle,

  openMobile,
  closeMobile,
  toggleMobile,

  isMobile: breakpoint.isMobile,
  isTablet: breakpoint.isTablet,
  isDesktop: breakpoint.isDesktop,
};
}
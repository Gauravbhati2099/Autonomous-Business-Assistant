import { create } from "zustand";

type UIState = {
  // ---------------------------------------------------------------------------
  // Sidebar State
  // ---------------------------------------------------------------------------

  sidebarCollapsed: boolean;
  sidebarMobileOpen: boolean;

  // ---------------------------------------------------------------------------
  // Sidebar Actions
  // ---------------------------------------------------------------------------

  toggleSidebar: () => void;

  setSidebarCollapsed: (collapsed: boolean) => void;

  toggleSidebarMobile: () => void;

  openSidebarMobile: () => void;

  closeSidebarMobile: () => void;
};

export const useUIStore = create<UIState>((set) => ({
  // ---------------------------------------------------------------------------
  // Sidebar State
  // ---------------------------------------------------------------------------

  sidebarCollapsed:
    localStorage.getItem("sidebar-collapsed") === "true",

  sidebarMobileOpen: false,

  // ---------------------------------------------------------------------------
  // Sidebar Actions
  // ---------------------------------------------------------------------------

  toggleSidebar: () =>
    set((state) => {
      const collapsed = !state.sidebarCollapsed;

      localStorage.setItem(
        "sidebar-collapsed",
        String(collapsed),
      );

      return {
        sidebarCollapsed: collapsed,
      };
    }),

  setSidebarCollapsed: (collapsed) => {
    localStorage.setItem(
      "sidebar-collapsed",
      String(collapsed),
    );

    set({
      sidebarCollapsed: collapsed,
    });
  },

  toggleSidebarMobile: () =>
    set((state) => ({
      sidebarMobileOpen: !state.sidebarMobileOpen,
    })),

  openSidebarMobile: () =>
    set({
      sidebarMobileOpen: true,
    }),

  closeSidebarMobile: () =>
    set({
      sidebarMobileOpen: false,
    }),
}));
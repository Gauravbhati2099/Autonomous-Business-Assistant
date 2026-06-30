import { create } from "zustand";

type UIState = {
  sidebarCollapsed: boolean;

  toggleSidebar: () => void;

  setSidebarCollapsed: (collapsed: boolean) => void;
};

export const useUIStore = create<UIState>((set) => ({
  sidebarCollapsed:
    localStorage.getItem("sidebar-collapsed") === "true",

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
}));
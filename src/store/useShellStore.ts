import { create } from "zustand";
import { persist } from "zustand/middleware";

export type WindowState = "normal" | "minimized" | "maximized";

export interface AppWindow {
  id: string;
  title: string;
  icon: string;
  content: string; // Simplified content for now
  isOpen: boolean;
  state: WindowState;
  x: number;
  y: number;
  width: number;
  height: number;
  zIndex: number;
  workspaceId: number;
}

export interface ShellSettings {
  dockPosition: "bottom" | "left" | "right";
  dockAutoHide: boolean;
  dockIconSize: number;
  blurIntensity: number;
  isDarkTheme: boolean;
  accentColor: string;
  workspaceCount: number;
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  timestamp: Date;
  appIcon?: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  date: Date;
}

interface ShellState {
  windows: AppWindow[];
  notifications: AppNotification[];
  events: CalendarEvent[];
  activeWindowId: string | null;
  activeWorkspace: number;
  isOverviewOpen: boolean;
  isAppGridOpen: boolean;
  settings: ShellSettings;

  // Actions
  openApp: (appId: string, title: string, icon: string) => void;
  closeWindow: (id: string) => void;
  minimizeWindow: (id: string) => void;
  maximizeWindow: (id: string) => void;
  focusWindow: (id: string) => void;
  setWorkspace: (id: number) => void;
  toggleOverview: (force?: boolean) => void;
  toggleAppGrid: (force?: boolean) => void;
  updateSettings: (settings: Partial<ShellSettings>) => void;
  moveWindowToWorkspace: (windowId: string, workspaceId: number) => void;
  updateWindowPosition: (id: string, x: number, y: number) => void;
  updateWindowSize: (id: string, width: number, height: number) => void;
  addNotification: (
    notification: Omit<AppNotification, "id" | "timestamp">,
  ) => void;
  removeNotification: (id: string) => void;
  clearNotifications: () => void;
  addCalendarEvent: (event: Omit<CalendarEvent, "id">) => void;
  removeCalendarEvent: (id: string) => void;
}

export const useShellStore = create<ShellState>()(
  persist(
    (set) => ({
      windows: [],
      notifications: [
        {
          id: "1",
          title: "notify-send",
          body: "hello",
          timestamp: new Date(),
        },
      ],
      activeWindowId: null,
      activeWorkspace: 0,
      isOverviewOpen: false,
      isAppGridOpen: false,
      settings: {
        dockPosition: "bottom",
        dockAutoHide: false,
        dockIconSize: 48,
        blurIntensity: 18,
        isDarkTheme: true,
        accentColor: "#3584e4",
        workspaceCount: 3,
      },

      addNotification: (notification) =>
        set((state) => ({
          notifications: [
            {
              ...notification,
              id: Math.random().toString(36).substring(7),
              timestamp: new Date(),
            },
            ...state.notifications,
          ],
        })),

      removeNotification: (id) =>
        set((state) => ({
          notifications: state.notifications.filter((n) => n.id !== id),
        })),

      clearNotifications: () => set({ notifications: [] }),

      events: [],
      addCalendarEvent: (event) =>
        set((state) => ({
          events: [
            ...state.events,
            { ...event, id: Math.random().toString(36).substring(7) },
          ],
        })),
      removeCalendarEvent: (id) =>
        set((state) => ({
          events: state.events.filter((e) => e.id !== id),
        })),

      openApp: (appId, title, icon) =>
        set((state) => {
          const existing = state.windows.find((w) => w.id === appId);
          if (existing) {
            return {
              activeWindowId: appId,
              isOverviewOpen: false,
              isAppGridOpen: false,
              windows: state.windows.map((w) =>
                w.id === appId ? { ...w, state: "normal" as WindowState } : w,
              ),
            };
          }

          const newWindow: AppWindow = {
            id: appId,
            title,
            icon,
            content: `Content for ${title}`,
            isOpen: true,
            state: "normal",
            x: 100 + state.windows.length * 40,
            y: 100 + state.windows.length * 40,
            width: 800,
            height: 600,
            zIndex: state.windows.length + 10,
            workspaceId: state.activeWorkspace,
          };

          return {
            windows: [...state.windows, newWindow],
            activeWindowId: appId,
            isOverviewOpen: false,
            isAppGridOpen: false,
          };
        }),

      closeWindow: (id) =>
        set((state) => ({
          windows: state.windows.filter((w) => w.id !== id),
          activeWindowId:
            state.activeWindowId === id ? null : state.activeWindowId,
        })),

      minimizeWindow: (id) =>
        set((state) => ({
          windows: state.windows.map((w) =>
            w.id === id ? { ...w, state: "minimized" } : w,
          ),
          activeWindowId:
            state.activeWindowId === id ? null : state.activeWindowId,
        })),

      maximizeWindow: (id) =>
        set((state) => ({
          windows: state.windows.map((w) =>
            w.id === id
              ? {
                  ...w,
                  state: w.state === "maximized" ? "normal" : "maximized",
                }
              : w,
          ),
        })),

      focusWindow: (id) =>
        set((state) => {
          const maxZ = Math.max(0, ...state.windows.map((w) => w.zIndex));
          return {
            activeWindowId: id,
            windows: state.windows.map((w) =>
              w.id === id ? { ...w, zIndex: maxZ + 1 } : w,
            ),
          };
        }),

      setWorkspace: (id) => set({ activeWorkspace: id }),

      toggleOverview: (force) =>
        set((state) => {
          const nextOverview =
            force !== undefined ? force : !state.isOverviewOpen;
          return {
            isOverviewOpen: nextOverview,
            isAppGridOpen: nextOverview ? state.isAppGridOpen : false,
          };
        }),

      toggleAppGrid: (force) =>
        set((state) => {
          const nextAppGrid =
            force !== undefined ? force : !state.isAppGridOpen;
          return {
            isAppGridOpen: nextAppGrid,
            // If we are closing the app grid, also close the overview to return to desktop
            isOverviewOpen: nextAppGrid ? true : false,
          };
        }),

      updateSettings: (newSettings) =>
        set((state) => ({
          settings: { ...state.settings, ...newSettings },
        })),

      moveWindowToWorkspace: (windowId, workspaceId) =>
        set((state) => ({
          windows: state.windows.map((w) =>
            w.id === windowId ? { ...w, workspaceId } : w,
          ),
        })),

      updateWindowPosition: (id, x, y) =>
        set((state) => ({
          windows: state.windows.map((w) => (w.id === id ? { ...w, x, y } : w)),
        })),

      updateWindowSize: (id, width, height) =>
        set((state) => ({
          windows: state.windows.map((w) =>
            w.id === id ? { ...w, width, height } : w,
          ),
        })),
    }),
    {
      name: "gnome-shell-storage",
      partialize: (state) => ({
        settings: state.settings,
        events: state.events,
      }),
    },
  ),
);

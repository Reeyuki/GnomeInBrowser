import { useShellStore } from "../store/useShellStore";
import { cn } from "../lib/utils";
import { motion, useAnimationControls } from "framer-motion";
import { useEffect, useState } from "react";

// 9-dot grid icon (no box, just dots) for the Show Applications button
const ShowAppsGrid = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <circle cx="5" cy="5" r="1.8" />
    <circle cx="12" cy="5" r="1.8" />
    <circle cx="19" cy="5" r="1.8" />
    <circle cx="5" cy="12" r="1.8" />
    <circle cx="12" cy="12" r="1.8" />
    <circle cx="19" cy="12" r="1.8" />
    <circle cx="5" cy="19" r="1.8" />
    <circle cx="12" cy="19" r="1.8" />
    <circle cx="19" cy="19" r="1.8" />
  </svg>
);

const APPS = [
  {
    id: "files",
    title: "Files",
    icon: "https://gitlab.gnome.org/GNOME/nautilus/-/raw/main/data/icons/hicolor/scalable/apps/org.gnome.Nautilus.svg?ref_type=heads",
  },
  {
    id: "web",
    title: "Web",
    icon: "https://gitlab.gnome.org/GNOME/epiphany/-/raw/main/data/icons/hicolor/scalable/apps/org.gnome.Epiphany.svg?ref_type=heads",
  },
  {
    id: "term",
    title: "Terminal",
    icon: "https://gitlab.gnome.org/GNOME/gnome-terminal/-/raw/master/data/icons/hicolor_apps_scalable_org.gnome.Terminal.svg?ref_type=heads",
  },
  {
    id: "software",
    title: "Software",
    icon: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1b/GNOME_Software_logo_%28version_40%2C_December_2020%29.svg/330px-GNOME_Software_logo_%28version_40%2C_December_2020%29.svg.png?_=20210816070931",
  },
  {
    id: "settings",
    title: "Settings",
    icon: "https://bluebaritone21.github.io/GNOME-online/apps/icons/settings.svg",
  },
];

function DockIcon({ app }: { app: any; isOverviewOpen: boolean }) {
  const windows = useShellStore((s) => s.windows);
  const openApp = useShellStore((s) => s.openApp);
  const activeWindowId = useShellStore((s) => s.activeWindowId);
  const settings = useShellStore((s) => s.settings);

  const isRunning = windows.some((w) => w.id === app.id);
  const isActive = activeWindowId === app.id;
  const iconSize = (settings.dockIconSize || 48) * 1.25;
  const launchControls = useAnimationControls();

  const handleLaunch = () => {
    openApp(app.id, app.title, app.icon);
    // Authentic GNOME stock launch zoom: quick scale-and-settle of the icon
    launchControls.start({
      scale: [1, 1.4, 1],
      transition: { duration: 0.4, ease: "easeOut" },
    });
  };

  return (
    <motion.div
      onClick={handleLaunch}
      animate={launchControls}
      className={cn(
        "rounded-2xl flex items-center justify-center relative cursor-pointer group transition-colors duration-150",
        "hover:bg-white/10 active:bg-white/15",
      )}
      style={{ width: iconSize, height: iconSize }}
    >
      <img
        src={app.icon}
        alt={app.title}
        className="w-[92%] h-[92%] object-contain"
      />

      {/* Tooltip */}
      <div className="absolute -top-10 bg-black/80 text-white text-[11px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap border border-white/10">
        {app.title}
      </div>

      {/* Running indicator */}
      {isRunning && (
        <div
          className={cn(
            "absolute -bottom-1.5 w-1 h-1 rounded-full transition-all duration-300",
            isActive ? "bg-white w-2" : "bg-white/60",
          )}
        />
      )}
    </motion.div>
  );
}

export const Dock = () => {
  const isOverviewOpen = useShellStore((s) => s.isOverviewOpen);
  const toggleAppGrid = useShellStore((s) => s.toggleAppGrid);
  const isAppGridOpen = useShellStore((s) => s.isAppGridOpen);
  const settings = useShellStore((s) => s.settings);
  const updateSettings = useShellStore((s) => s.updateSettings);
  const [dockVisible, setDockVisible] = useState(true);

  // Dynamic auto-hide: dock slides away unless the pointer is near its edge
  useEffect(() => {
    if (!settings.dockAutoHide) {
      setDockVisible(true);
      return;
    }
    let hideTimer: ReturnType<typeof setTimeout> | undefined;
    const pos = settings.dockPosition;
    const onMove = (e: MouseEvent) => {
      const threshold = 6;
      const near =
        pos === "bottom"
          ? e.clientY >= globalThis.innerHeight - threshold
          : pos === "left"
            ? e.clientX <= threshold
            : e.clientX >= globalThis.innerWidth - threshold;
      if (near) {
        setDockVisible(true);
        if (hideTimer) {
          clearTimeout(hideTimer);
          hideTimer = undefined;
        }
      } else if (!hideTimer) {
        hideTimer = setTimeout(() => setDockVisible(false), 600);
      }
    };
    globalThis.addEventListener("mousemove", onMove);
    return () => {
      globalThis.removeEventListener("mousemove", onMove);
      if (hideTimer) clearTimeout(hideTimer);
    };
  }, [settings.dockAutoHide, settings.dockPosition]);

  // Always visible while in the overview
  useEffect(() => {
    if (isOverviewOpen) setDockVisible(true);
  }, [isOverviewOpen]);

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    // Simple toggle for position just to show configurability
    const positions: ("bottom" | "left" | "right")[] = [
      "bottom",
      "left",
      "right",
    ];
    const currentIndex = positions.indexOf(settings.dockPosition);
    const nextPosition = positions[(currentIndex + 1) % positions.length];
    updateSettings({ dockPosition: nextPosition });
  };

  const getDockClasses = () => {
    switch (settings.dockPosition) {
      case "left":
        return "fixed left-3 top-1/2 -translate-y-1/2 flex-col z-[150]";
      case "right":
        return "fixed right-3 top-1/2 -translate-y-1/2 flex-col z-[150]";
      default:
        return "fixed left-1/2 -translate-x-1/2 bottom-3 z-[150]";
    }
  };

  const shown = isOverviewOpen || dockVisible;

  return (
    <div className={getDockClasses()} onContextMenu={handleContextMenu}>
      <motion.div
        animate={{
          opacity: shown ? 1 : 0,
          y: !shown && settings.dockPosition === "bottom" ? 120 : 0,
          x:
            !shown && settings.dockPosition === "left"
              ? -120
              : !shown && settings.dockPosition === "right"
                ? 120
                : 0,
        }}
        transition={{ duration: 0.25, ease: "easeOut" }}
        style={{ pointerEvents: shown ? "auto" : "none" }}
        className={cn(
          "flex items-center gap-3 px-3 py-3 bg-[#1e1e1e]/60 backdrop-blur-[24px] border border-white/10 shadow-2xl",
          settings.dockPosition === "bottom"
            ? "flex-row rounded-[28px]"
            : "flex-col rounded-[28px]",
        )}
      >
        {APPS.map((app) => (
          <DockIcon key={app.id} app={app} isOverviewOpen={isOverviewOpen} />
        ))}

        <div className="w-[1px] h-10 bg-white/10 mx-1" />

        {/* Show Apps Button - larger scale */}
        <div
          onClick={() => toggleAppGrid()}
          className={cn(
            "w-16 h-16 rounded-2xl flex items-center justify-center cursor-pointer transition-colors duration-150 hover:bg-white/10 active:bg-white/15",
            isAppGridOpen ? "bg-white/20" : "",
          )}
        >
          <ShowAppsGrid className="text-white w-10 h-10" />
        </div>
      </motion.div>
    </div>
  );
};

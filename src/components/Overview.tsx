import { motion, AnimatePresence } from "framer-motion";
import { Search, ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useShellStore } from "../store/useShellStore";
import { cn, getWorkspaceCount } from "../lib/utils";
import {
  setWorkspaceHoverHandler,
  workspaceThumbRefs,
} from "../lib/workspaceDnd";

export const ALL_APPS = [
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
  {
    id: "photos",
    title: "Photos",
    icon: "https://bluebaritone21.github.io/GNOME-online/apps/icons/loupe.svg",
  },
  {
    id: "calendar",
    title: "Calendar",
    icon: "https://gitlab.gnome.org/GNOME/gnome-calendar/-/raw/main/data/icons/hicolor/scalable/apps/org.gnome.Calendar.svg?ref_type=heads",
  },
  {
    id: "weather",
    title: "Weather",
    icon: "https://gitlab.gnome.org/GNOME/gnome-weather/-/raw/main/data/icons/hicolor/scalable/apps/org.gnome.Weather.svg?ref_type=heads",
  },
  {
    id: "contacts",
    title: "Contacts",
    icon: "https://gitlab.gnome.org/GNOME/gnome-contacts/-/raw/main/data/icons/hicolor/scalable/apps/org.gnome.Contacts.svg?ref_type=heads",
  },
];

const PAGE_SIZE = 8;

export const Overview = () => {
  const isOverviewOpen = useShellStore((s) => s.isOverviewOpen);
  const isAppGridOpen = useShellStore((s) => s.isAppGridOpen);
  const windows = useShellStore((s) => s.windows);
  const activeWorkspace = useShellStore((s) => s.activeWorkspace);
  const toggleOverview = useShellStore((s) => s.toggleOverview);
  const setWorkspace = useShellStore((s) => s.setWorkspace);
  const openApp = useShellStore((s) => s.openApp);
  const toggleAppGrid = useShellStore((s) => s.toggleAppGrid);

  const [hoveredWs, setHoveredWs] = useState<number | null>(null);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);
  const [direction, setDirection] = useState(1);

  const workspaceCount = getWorkspaceCount(windows, activeWorkspace);

  const staggerContainer = {
    hidden: {},
    show: { transition: { staggerChildren: 0.05 } },
  };

  const staggerItem = {
    hidden: { opacity: 0, y: 16, scale: 0.96 },
    show: { opacity: 1, y: 0, scale: 1 },
  };

  const gridContainer = {
    hidden: {},
    show: { transition: { staggerChildren: 0.035 } },
  };

  const gridItem = {
    hidden: { opacity: 0, y: 24, scale: 0.9 },
    show: { opacity: 1, y: 0, scale: 1 },
  };

  useEffect(() => {
    if (!isOverviewOpen) return;
    setWorkspaceHoverHandler(setHoveredWs);
    return () => {
      setWorkspaceHoverHandler(null);
      setHoveredWs(null);
    };
  }, [isOverviewOpen]);

  useEffect(() => {
    workspaceThumbRefs.length = workspaceCount;
  }, [workspaceCount]);

  const filtered = useMemo(
    () =>
      ALL_APPS.filter((a) =>
        a.title.toLowerCase().includes(query.trim().toLowerCase()),
      ),
    [query],
  );

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount - 1);
  const pageApps = filtered.slice(
    safePage * PAGE_SIZE,
    (safePage + 1) * PAGE_SIZE,
  );

  useEffect(() => {
    setPage(0);
  }, [query]);

  const goToPage = (p: number) => {
    const target = Math.min(Math.max(p, 0), pageCount - 1);
    if (target === safePage) return;
    setDirection(target > safePage ? 1 : -1);
    setPage(target);
  };

  if (!isOverviewOpen) return null;

  return (
    <>
      {/* Dim/Blur Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[75] bg-black/20"
        onClick={() => toggleOverview(false)}
      />

      {/* Shell Content Overlay */}
      <div className="fixed inset-0 z-[95] pointer-events-none flex flex-col items-center">
        {/* Search Bar (Top) */}
        <div
          className="mt-12 w-[480px] pointer-events-auto"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/50 w-5 h-5" />
            <input
              type="text"
              placeholder="Type to search"
              autoFocus
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                if (e.target.value && !isAppGridOpen) toggleAppGrid(true);
              }}
              className="w-full h-12 bg-white/10 backdrop-blur-3xl rounded-full pl-12 pr-6 text-white text-base font-semibold outline-none border border-white/10 focus:ring-2 focus:ring-blue-500/50 transition-all shadow-2xl"
            />
          </div>
        </div>

        {/* Workspaces (Below Search) */}
        {workspaceCount >= 2 && (
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="show"
            className="mt-6 flex gap-4 p-2.5 bg-white/5 backdrop-blur-2xl rounded-[20px] border border-white/10 shadow-2xl pointer-events-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {Array.from({ length: workspaceCount }).map((_, i) => {
              const winCount = windows.filter(
                (w) => w.workspaceId === i,
              ).length;
              const isActive = activeWorkspace === i;
              const isHovered = hoveredWs === i;
              return (
                <motion.button
                  key={i}
                  variants={staggerItem}
                  ref={(el) => {
                    workspaceThumbRefs[i] = el;
                  }}
                  onClick={() => setWorkspace(i)}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className={cn(
                    "w-32 h-20 rounded-xl transition-colors border-[2px] overflow-hidden bg-black/30 relative group",
                    isActive
                      ? "border-blue-500 shadow-lg shadow-blue-500/20"
                      : isHovered
                        ? "border-blue-400 bg-blue-500/20"
                        : "border-white/5 hover:border-white/20",
                  )}
                >
                  <div className="w-full h-full flex items-center justify-center gap-1">
                    {winCount > 0 ? (
                      Array.from({ length: Math.min(winCount, 5) }).map(
                        (_, j) => (
                          <div
                            key={j}
                            className="w-2 h-2 rounded-full bg-white/60"
                          />
                        ),
                      )
                    ) : (
                      <div className="w-4 h-2.5 border border-white/10 rounded-sm opacity-20" />
                    )}
                  </div>
                </motion.button>
              );
            })}
          </motion.div>
        )}

        {/* Main Content Area (App Grid or Windows) */}
        <div className="flex-1 w-full max-w-[1000px] mt-10 relative pointer-events-auto overflow-hidden">
          <AnimatePresence mode="wait">
            {isAppGridOpen && (
              <motion.div
                key="appgrid"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="w-full h-full flex flex-col items-center"
              >
                <div className="relative flex-1 flex items-center justify-center w-full px-12">
                  {pageCount > 1 && (
                    <button
                      onClick={() => goToPage(page - 1)}
                      disabled={safePage === 0}
                      className="absolute left-0 z-10 p-4 text-white disabled:opacity-20 hover:bg-white/5 rounded-full transition-colors"
                    >
                      <ChevronLeft size={36} />
                    </button>
                  )}
                  {pageCount > 1 && (
                    <button
                      onClick={() => goToPage(page + 1)}
                      disabled={safePage === pageCount - 1}
                      className="absolute right-0 z-10 p-4 text-white disabled:opacity-20 hover:bg-white/5 rounded-full transition-colors"
                    >
                      <ChevronRight size={36} />
                    </button>
                  )}

                  <AnimatePresence custom={direction} initial={false}>
                    <motion.div
                      key={safePage}
                      custom={direction}
                      variants={{
                        enter: (d: number) => ({
                          x: `${d * 100}%`,
                          opacity: 1,
                        }),
                        center: { x: 0, opacity: 1 },
                        exit: (d: number) => ({
                          x: `${d * -100}%`,
                          opacity: 1,
                        }),
                      }}
                      initial="enter"
                      animate="center"
                      exit="exit"
                      transition={{ duration: 0.35, ease: "easeInOut" }}
                      className="absolute inset-0 flex items-center justify-center"
                    >
                      <motion.div
                        variants={gridContainer}
                        initial="hidden"
                        animate="show"
                        className="grid grid-cols-4 gap-x-16 gap-y-12"
                      >
                        {pageApps.map((app) => (
                          <motion.div
                            key={app.id}
                            variants={gridItem}
                            whileHover={{ scale: 1.08, y: -4 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => openApp(app.id, app.title, app.icon)}
                            className="flex flex-col items-center gap-4 cursor-pointer group"
                          >
                            <div className="w-24 h-24">
                              <img
                                src={app.icon}
                                alt=""
                                className="w-full h-full object-contain"
                              />
                            </div>
                            <span className="text-white text-sm font-semibold tracking-wide text-center drop-shadow-md">
                              {app.title}
                            </span>
                          </motion.div>
                        ))}
                      </motion.div>
                    </motion.div>
                  </AnimatePresence>
                </div>

                {pageCount > 1 && (
                  <div className="flex gap-2 pb-12">
                    {Array.from({ length: pageCount }).map((_, i) => (
                      <button
                        key={i}
                        onClick={() => goToPage(i)}
                        className={cn(
                          "h-2 rounded-full transition-all",
                          i === safePage ? "w-6 bg-white" : "w-2 bg-white/20",
                        )}
                      />
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </>
  );
};

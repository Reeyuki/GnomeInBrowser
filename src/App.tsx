import { useEffect, useState, useRef } from "react";
import { TopBar } from "./components/TopBar";
import { Dock } from "./components/Dock";
import { WindowManager } from "./components/Window";
import { Overview, ALL_APPS } from "./components/Overview";
import { useShellStore } from "./store/useShellStore";
import { AnimatePresence, motion } from "framer-motion";
import { cn, getSnapRect } from "./lib/utils";

const RunnerDialog = ({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) => {
  const openApp = useShellStore((s) => s.openApp);
  const [query, setQuery] = useState("");
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    setQuery("");
  }, [isOpen]);

  if (!isOpen) return null;

  const matches = query.trim()
    ? ALL_APPS.filter((a) =>
        a.title.toLowerCase().includes(query.trim().toLowerCase()),
      ).slice(0, 5)
    : [];

  const run = (app?: (typeof ALL_APPS)[number]) => {
    if (app) openApp(app.id, app.title, app.icon);
    onClose();
  };

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.15, ease: "easeOut" }}
      className="fixed top-14 left-1/2 -translate-x-1/2 z-[220] w-[480px] bg-[#242424]/95 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl p-3"
    >
      <input
        autoFocus
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") run(matches[0]);
          if (e.key === "Escape") onClose();
        }}
        placeholder="Type a command or app name..."
        className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-blue-500/50 transition-colors"
      />
      {matches.length > 0 && (
        <div className="mt-2">
          {matches.map((app) => (
            <div
              key={app.id}
              onClick={() => run(app)}
              className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-white/10 cursor-pointer"
            >
              <img src={app.icon} alt="" className="w-5 h-5 object-contain" />
              <span className="text-sm text-white font-semibold">
                {app.title}
              </span>
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
};

function App() {
  const isOverviewOpen = useShellStore((s) => s.isOverviewOpen);
  const isAppGridOpen = useShellStore((s) => s.isAppGridOpen);
  const toggleOverview = useShellStore((s) => s.toggleOverview);
  const toggleAppGrid = useShellStore((s) => s.toggleAppGrid);
  const settings = useShellStore((s) => s.settings);
  const windows = useShellStore((s) => s.windows);
  const activeWindowId = useShellStore((s) => s.activeWindowId);
  const updateWindowPosition = useShellStore((s) => s.updateWindowPosition);
  const updateWindowSize = useShellStore((s) => s.updateWindowSize);
  const [isRunnerOpen, setIsRunnerOpen] = useState(false);

  // Handle Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Super / Windows / Meta key => acts exactly like clicking "Activities"
      const isSuperKey =
        e.key === "Meta" ||
        e.key === "Super" ||
        e.code === "MetaLeft" ||
        e.code === "MetaRight";

      // Alt + F2 => run dialog
      if (e.altKey && e.key === "F2") {
        e.preventDefault();
        setIsRunnerOpen((o) => !o);
        return;
      }

      // Super + Arrow => snap the active window
      const snapMap: Record<string, "left" | "right" | "top" | "bottom"> = {
        ArrowLeft: "left",
        ArrowRight: "right",
        ArrowUp: "top",
        ArrowDown: "bottom",
      };
      if ((e.metaKey || e.ctrlKey) && snapMap[e.key]) {
        e.preventDefault();
        const active = windows.find(
          (w) => w.id === activeWindowId && w.state !== "minimized",
        );
        if (active) {
          const rect = getSnapRect(snapMap[e.key]);
          updateWindowPosition(active.id, rect.x, rect.y);
          updateWindowSize(active.id, rect.width, rect.height);
        }
        return;
      }

      if (isSuperKey) {
        e.preventDefault(); // keep the OS/browser from intercepting
        if (e.repeat) return; // holding the key shouldn't retrigger the toggle

        // Same logic as the Activities button in the top bar:
        // toggles the overview and closes the app grid if it's open.
        toggleOverview();
        return;
      }

      // Escape only closes whatever shell surface is open, never opens one.
      if (e.key === "Escape") {
        if (isRunnerOpen) {
          setIsRunnerOpen(false);
        } else if (isAppGridOpen) {
          toggleAppGrid(false);
        } else if (isOverviewOpen) {
          toggleOverview(false);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    isOverviewOpen,
    isAppGridOpen,
    isRunnerOpen,
    toggleOverview,
    toggleAppGrid,
    windows,
    activeWindowId,
    updateWindowPosition,
    updateWindowSize,
  ]);

  return (
    <div
      className={cn(
        "relative w-full h-screen overflow-hidden select-none font-sans transition-colors duration-500",
        settings.isDarkTheme
          ? "bg-[#1a1a1a] text-white"
          : "bg-gray-100 text-black",
      )}
    >
      {/* Blurred outer wallpaper — shown behind the scaled workspace in the Overview */}
      <motion.div
        className={cn(
          "absolute inset-0 bg-cover bg-center z-0 transition-[filter] duration-300",
          isOverviewOpen || isAppGridOpen
            ? "brightness-[0.7] blur-[10px]"
            : "brightness-100 blur-none",
        )}
        style={{ backgroundImage: `url("${import.meta.env.BASE_URL}bg.svg")` }}
        animate={{ opacity: isOverviewOpen || isAppGridOpen ? 1 : 0 }}
        transition={{ duration: 0.3 }}
      />

      {/* Workspace wallpaper — scales down by 15% of the screen borders in the Overview */}
      <motion.div
        className={cn(
          "absolute inset-0 bg-cover bg-center z-[1] transition-[filter] duration-300",
          isOverviewOpen || isAppGridOpen
            ? "brightness-[0.9]"
            : "brightness-100",
        )}
        style={{ backgroundImage: `url("${import.meta.env.BASE_URL}bg.svg")` }}
        animate={{
          scale: isOverviewOpen ? 0.7 : 1,
          opacity: isAppGridOpen ? 0 : 1,
        }}
        transition={{ type: "spring", damping: 25, stiffness: 200 }}
      />

      {/* Top Bar */}
      <TopBar />

      {/* Alt+F2 Run Dialog */}
      <AnimatePresence>
        {isRunnerOpen && (
          <RunnerDialog
            isOpen={isRunnerOpen}
            onClose={() => setIsRunnerOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <main className="relative w-full h-full pt-8 overflow-hidden">
        {/* Windows Container */}
        <motion.div
          animate={{
            opacity: isAppGridOpen ? 0 : 1,
          }}
          transition={{ duration: 0.2 }}
          className="w-full h-full"
        >
          <WindowManager />
        </motion.div>

        {/* Overlays */}
        <AnimatePresence>{isOverviewOpen && <Overview />}</AnimatePresence>

        {/* Dock */}
        <Dock />
      </main>

      {/* Global styles for range inputs and scrollbars */}
      <style
        dangerouslySetInnerHTML={{
          __html: `
        input[type=range] {
          -webkit-appearance: none;
          background: transparent;
        }
        input[type=range]::-webkit-slider-runnable-track {
          height: 6px;
          border-radius: 3px;
        }
        input[type=range]::-webkit-slider-thumb {
          -webkit-appearance: none;
          height: 20px;
          width: 20px;
          border-radius: 50%;
          background: #ffffff;
          border: 1px solid rgba(0,0,0,0.1);
          margin-top: -7px;
          box-shadow: 0 2px 5px rgba(0,0,0,0.4);
          cursor: pointer;
          transition: transform 0.1s ease;
        }
        input[type=range]:active::-webkit-slider-thumb {
          transform: scale(1.1);
        }
        ::-webkit-scrollbar {
          width: 8px;
          height: 8px;
        }
        ::-webkit-scrollbar-track {
          background: transparent;
        }
        ::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 4px;
        }
        ::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.2);
        }
      `,
        }}
      />
    </div>
  );
}

export default App;

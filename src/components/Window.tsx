import { motion, useDragControls, AnimatePresence } from "framer-motion";
import { X, Minus, Square, Maximize2 } from "lucide-react";
import { useRef, memo } from "react";
import { useShellStore, AppWindow } from "../store/useShellStore";
import { cn, detectSnapRegion, getSnapRect } from "../lib/utils";
import {
  findWorkspaceAtPoint,
  workspaceHoverHandler,
} from "../lib/workspaceDnd";

const WindowContent = ({ id }: { id: string }) => {
  switch (id) {
    case "files":
      return (
        <div className="p-4 grid grid-cols-4 gap-4">
          {[
            "Documents",
            "Downloads",
            "Music",
            "Pictures",
            "Videos",
            "Projects",
          ].map((folder) => (
            <div
              key={folder}
              className="flex flex-col items-center gap-2 group cursor-pointer p-2 rounded hover:bg-white/10"
            >
              <div className="w-16 h-16 bg-blue-500 rounded-lg flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
                <span className="text-white text-xs">📁</span>
              </div>
              <span className="text-[13px] text-white/90">{folder}</span>
            </div>
          ))}
        </div>
      );
    case "term":
      return (
        <div className="p-4 font-mono text-sm text-green-400 h-full bg-[#1a1a1a]">
          <p>gnome@linux:~$ neofetch</p>
          <pre className="text-[10px] leading-tight">
            {`       .---.
      /     \\
      | () () |
       \\  ^  /
        |||||
        |||||
`}
          </pre>
          <p>OS: GNOME Web Edition</p>
          <p>Kernel: React 18.2.0</p>
          <p>Shell: Framer Motion</p>
          <p>WM: Zustand</p>
          <p className="animate-pulse mt-2">_</p>
        </div>
      );
    case "web":
      return (
        <div className="flex flex-col h-full bg-white">
          <div className="bg-gray-100 p-2 flex items-center gap-2 border-b">
            <div className="flex gap-1">
              <div className="w-3 h-3 rounded-full bg-red-400" />
              <div className="w-3 h-3 rounded-full bg-yellow-400" />
              <div className="w-3 h-3 rounded-full bg-green-400" />
            </div>
            <div className="flex-1 bg-white rounded px-3 py-1 text-xs text-gray-500 border">
              https://www.gnome.org
            </div>
          </div>
          <div className="flex-1 flex items-center justify-center flex-col text-gray-400 p-8 text-center">
            <Globe size={48} className="mb-4 opacity-20" />
            <h2 className="text-xl font-bold text-gray-800">
              Welcome to GNOME Web
            </h2>
            <p className="mt-2">Browse the web with simplicity and speed.</p>
          </div>
        </div>
      );
    default:
      return (
        <div className="p-8 flex items-center justify-center text-white/30 h-full italic">
          Application content placeholder...
        </div>
      );
  }
};

// Re-import Globe because it's used in web content
import { Globe } from "lucide-react";

interface WindowProps {
  window: AppWindow;
  overviewPos?: { x: number; y: number; scale: number };
  isActive: boolean;
}

export const Window = memo(function Window({
  window,
  overviewPos,
  isActive,
}: WindowProps) {
  const closeWindow = useShellStore((s) => s.closeWindow);
  const minimizeWindow = useShellStore((s) => s.minimizeWindow);
  const maximizeWindow = useShellStore((s) => s.maximizeWindow);
  const focusWindow = useShellStore((s) => s.focusWindow);
  const updateWindowPosition = useShellStore((s) => s.updateWindowPosition);
  const updateWindowSize = useShellStore((s) => s.updateWindowSize);
  const isOverviewOpen = useShellStore((s) => s.isOverviewOpen);
  const toggleOverview = useShellStore((s) => s.toggleOverview);
  const moveWindowToWorkspace = useShellStore((s) => s.moveWindowToWorkspace);
  const setWorkspace = useShellStore((s) => s.setWorkspace);

  const controls = useDragControls();
  const wasDragged = useRef(false);
  const snapPreviewRef = useRef<HTMLDivElement>(null);

  const showSnapPreview = (region: ReturnType<typeof detectSnapRegion>) => {
    const el = snapPreviewRef.current;
    if (!el) return;
    const rect = region ? getSnapRect(region) : null;
    if (!rect) {
      el.style.display = "none";
      return;
    }
    el.style.display = "block";
    el.style.left = `${rect.x}px`;
    el.style.top = `${rect.y}px`;
    el.style.width = `${rect.width}px`;
    el.style.height = `${rect.height}px`;
  };

  const hideSnapPreview = () => {
    if (snapPreviewRef.current) snapPreviewRef.current.style.display = "none";
  };

  const isMaximized = window.state === "maximized";
  const isMinimized = window.state === "minimized" && !isOverviewOpen;

  const displayX =
    isOverviewOpen && overviewPos ? overviewPos.x : isMaximized ? 0 : window.x;
  const displayY =
    isOverviewOpen && overviewPos ? overviewPos.y : isMaximized ? 0 : window.y;
  const displayScale = isOverviewOpen && overviewPos ? overviewPos.scale : 1;

  return (
    <>
      {/* Snap preview overlay */}
      <div
        ref={snapPreviewRef}
        className="hidden pointer-events-none fixed z-[5] rounded-lg border-2 border-[#3584e4] bg-[#3584e4]/20"
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{
          opacity: isMinimized ? 0 : 1,
          scale: isMinimized ? 0.5 : displayScale,
          width: isMaximized && !isOverviewOpen ? "100vw" : window.width,
          height:
            isMaximized && !isOverviewOpen
              ? "calc(100vh - 32px)"
              : window.height,
          x: isMinimized ? 0 : displayX,
          y: isMinimized ? globalThis.innerHeight : displayY,
          zIndex: isMinimized ? -1 : window.zIndex,
        }}
        exit={{ opacity: 0, scale: 0.85, transition: { duration: 0.18 } }}
        transition={{ type: "spring", damping: 25, stiffness: 300, mass: 0.5 }}
        style={{ pointerEvents: isMinimized ? "none" : "auto" }}
        whileDrag={
          !isOverviewOpen && !isMaximized
            ? { scale: 1.03, boxShadow: "0 30px 60px rgba(0,0,0,0.5)" }
            : undefined
        }
        drag={isOverviewOpen ? true : !isMaximized}
        dragControls={controls}
        dragListener={isOverviewOpen}
        dragMomentum={false}
        dragSnapToOrigin={isOverviewOpen}
        onDragStart={() => {
          if (!isOverviewOpen) {
            hideSnapPreview();
            return;
          }
          wasDragged.current = false;
          workspaceHoverHandler?.(null);
        }}
        onDrag={(_, info) => {
          if (isOverviewOpen) {
            // Hit-test against workspace thumbnails while dragging
            const idx = findWorkspaceAtPoint(info.point.x, info.point.y);
            workspaceHoverHandler?.(idx);
            return;
          }
          showSnapPreview(detectSnapRegion(info.point));
        }}
        onDragEnd={(_, info) => {
          hideSnapPreview();
          if (isOverviewOpen) {
            wasDragged.current =
              Math.abs(info.offset.x) > 4 || Math.abs(info.offset.y) > 4;
            const idx = findWorkspaceAtPoint(info.point.x, info.point.y);
            workspaceHoverHandler?.(null);
            if (idx !== null && idx !== window.workspaceId) {
              // Move the window to the dropped workspace and switch to it
              moveWindowToWorkspace(window.id, idx);
              setWorkspace(idx);
            }
          } else {
            const region = detectSnapRegion(info.point);
            if (region) {
              const rect = getSnapRect(region);
              updateWindowPosition(window.id, rect.x, rect.y);
              updateWindowSize(window.id, rect.width, rect.height);
            } else {
              updateWindowPosition(
                window.id,
                window.x + info.offset.x,
                window.y + info.offset.y,
              );
            }
          }
        }}
        onMouseDown={() => !isOverviewOpen && focusWindow(window.id)}
        onClick={() => {
          if (isOverviewOpen && !wasDragged.current) {
            focusWindow(window.id);
            toggleOverview(false);
          }
        }}
        className={cn(
          "absolute flex flex-col overflow-hidden bg-[#242424] shadow-2xl transition-shadow duration-300 group",
          isMaximized && !isOverviewOpen
            ? "rounded-none"
            : "rounded-xl border border-white/10",
          isActive
            ? "ring-1 ring-blue-500/50 shadow-blue-900/20"
            : "opacity-95 shadow-black/40",
          isOverviewOpen
            ? "cursor-pointer hover:ring-2 hover:ring-white/30"
            : "",
        )}
      >
        {/* Header Bar */}
        <div
          className={cn(
            "h-12 flex items-center justify-between px-4 select-none shrink-0",
            isActive || isOverviewOpen ? "bg-[#2e2e2e]" : "bg-[#242424]",
          )}
          onPointerDown={(e) => !isOverviewOpen && controls.start(e)}
          onDoubleClick={() => !isOverviewOpen && maximizeWindow(window.id)}
        >
          <div className="flex items-center gap-2">
            <img src={window.icon} className="w-5 h-5 object-contain" alt="" />
            <span className="text-[13px] font-semibold text-white">
              {window.title}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {!isOverviewOpen && (
              <>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    minimizeWindow(window.id);
                  }}
                  className="p-1.5 rounded-full hover:bg-white/10 text-white/60 transition-colors"
                >
                  <Minus size={14} />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    maximizeWindow(window.id);
                  }}
                  className="p-1.5 rounded-full hover:bg-white/10 text-white/60 transition-colors"
                >
                  {isMaximized ? <Square size={12} /> : <Maximize2 size={12} />}
                </button>
              </>
            )}

            <button
              onClick={(e) => {
                e.stopPropagation();
                closeWindow(window.id);
              }}
              className={cn(
                "p-1.5 rounded-full transition-all",
                isOverviewOpen
                  ? "bg-white/20 hover:bg-red-500 text-white opacity-0 group-hover:opacity-100 scale-0 group-hover:scale-110"
                  : "bg-red-500/10 hover:bg-red-500/80 text-red-500 hover:text-white",
              )}
            >
              <X size={14} />
            </button>
          </div>
        </div>

        {/* Content Area */}
        <div
          className={cn(
            "flex-1 overflow-auto relative",
            isOverviewOpen && "pointer-events-none",
          )}
        >
          <WindowContent id={window.id} />
        </div>
      </motion.div>
    </>
  );
});

export const WindowManager = () => {
  const windows = useShellStore((s) => s.windows);
  const activeWorkspace = useShellStore((s) => s.activeWorkspace);
  const isOverviewOpen = useShellStore((s) => s.isOverviewOpen);
  const activeWindowId = useShellStore((s) => s.activeWindowId);
  const currentWorkspaceWindows = windows.filter(
    (w) => w.workspaceId === activeWorkspace,
  );

  const containerZIndex = isOverviewOpen ? "z-[90]" : "z-10";

  // Calculate grid for overview
  const getOverviewPos = (index: number, total: number) => {
    if (!isOverviewOpen) return undefined;

    const screenWidth = window.innerWidth;
    const screenHeight = window.innerHeight - 32; // Excluding top bar

    // Simple grid calculation
    const cols = Math.ceil(Math.sqrt(total));
    const rows = Math.ceil(total / cols);

    const paddingX = 100;
    const paddingY = 240; // More space at top for search and workspaces

    const availableWidth = screenWidth - paddingX * 2;
    const availableHeight = screenHeight - paddingY - 100; // 100 padding at bottom for dock

    const cellWidth = availableWidth / cols;
    const cellHeight = availableHeight / rows;

    const col = index % cols;
    const row = Math.floor(index / cols);

    // Target base size for windows is 800x600
    // We want them to fit in the cell while maintaining aspect ratio
    const scale = Math.min(
      0.9,
      (cellWidth * 0.85) / 800,
      (cellHeight * 0.85) / 600,
    );

    const x = paddingX + col * cellWidth + cellWidth / 2 - 400;
    const y = paddingY + row * cellHeight + cellHeight / 2 - 300;

    return { x, y, scale };
  };

  return (
    <div
      className={cn(
        "fixed inset-0 top-8 pointer-events-none overflow-hidden",
        containerZIndex,
      )}
    >
      <div className="relative w-full h-full pointer-events-auto">
        <AnimatePresence initial={false}>
          {currentWorkspaceWindows.map((window, i) => (
            <Window
              key={window.id}
              window={window}
              isActive={activeWindowId === window.id}
              overviewPos={getOverviewPos(i, currentWorkspaceWindows.length)}
            />
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
};

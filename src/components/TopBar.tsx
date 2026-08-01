import { useState, useEffect, useRef } from "react";
import type { Ref } from "react";
import { format } from "date-fns";
import {
  Wifi,
  Bluetooth,
  Volume2,
  Battery,
  Shield,
  ChevronDown,
  Moon,
  Sun,
  Camera,
  Settings,
  Power,
} from "lucide-react";
import { useShellStore } from "../store/useShellStore";
import { cn, getWorkspaceCount } from "../lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { CalendarPanel } from "./CalendarPanel";

const QuickSettings = ({
  isOpen,
  ref,
}: {
  isOpen: boolean;
  onClose: () => void;
  ref?: Ref<HTMLDivElement>;
}) => {
  const settings = useShellStore((s) => s.settings);
  const updateSettings = useShellStore((s) => s.updateSettings);
  const [volume, setVolume] = useState(65);
  const [brightness, setBrightness] = useState(80);

  if (!isOpen) return null;

  const TogglePill = ({
    icon: Icon,
    label,
    active,
    onClick,
    hasChevron,
  }: {
    icon: any;
    label: string;
    active: boolean;
    onClick: () => void;
    hasChevron?: boolean;
  }) => (
    <div className="flex items-center w-full bg-white/10 rounded-full overflow-hidden h-12">
      <button
        onClick={onClick}
        className={cn(
          "flex-1 flex items-center px-4 h-full transition-colors",
          active ? "bg-blue-600 text-white" : "hover:bg-white/20 text-gray-200",
        )}
      >
        <Icon size={20} strokeWidth={3} className="mr-3" />
        <span className="text-sm font-bold tracking-tight">{label}</span>
      </button>
      {hasChevron && (
        <button
          className={cn(
            "w-10 h-full flex items-center justify-center border-l border-white/10 transition-colors",
            active
              ? "bg-blue-600 text-white"
              : "hover:bg-white/20 text-gray-200",
          )}
        >
          <ChevronDown size={16} />
        </button>
      )}
    </div>
  );

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, scale: 0.95, y: -20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, y: -20 }}
      transition={{ duration: 0.15, ease: "easeOut" }}
      className="absolute top-10 right-2 w-80 bg-[#242424]/95 backdrop-blur-xl border border-white/10 rounded-[24px] shadow-2xl p-4 z-[210] text-white"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center bg-white/10 rounded-full px-3 py-1 text-xs font-medium">
          <Battery size={14} className="mr-2" />
          <span>100%</span>
        </div>
        <div className="flex gap-2">
          <button className="p-2 bg-white/10 rounded-full hover:bg-white/20 transition-colors">
            <Camera size={18} strokeWidth={3} />
          </button>
          <button className="p-2 bg-white/10 rounded-full hover:bg-white/20 transition-colors">
            <Settings size={18} strokeWidth={3} />
          </button>
          <button className="p-2 bg-white/10 rounded-full hover:bg-white/20 transition-colors text-red-400">
            <Power size={18} strokeWidth={3} />
          </button>
        </div>
      </div>

      {/* Sliders */}
      <div className="space-y-4 mb-6 px-1">
        <div className="flex items-center gap-3">
          <Volume2 size={20} strokeWidth={3} className="text-gray-400" />
          <input
            type="range"
            value={volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            className="w-full h-1.5 rounded-lg appearance-none cursor-pointer accent-blue-500"
            style={{
              background: `linear-gradient(to right, #3584e4 ${volume}%, rgba(255, 255, 255, 0.1) ${volume}%)`,
            }}
          />
        </div>
        <div className="flex items-center gap-3">
          <Sun size={20} strokeWidth={3} className="text-gray-400" />
          <input
            type="range"
            value={brightness}
            onChange={(e) => setBrightness(Number(e.target.value))}
            className="w-full h-1.5 rounded-lg appearance-none cursor-pointer accent-blue-500"
            style={{
              background: `linear-gradient(to right, #3584e4 ${brightness}%, rgba(255, 255, 255, 0.1) ${brightness}%)`,
            }}
          />
        </div>
      </div>

      {/* Toggles */}
      <div className="grid grid-cols-2 gap-2">
        <TogglePill
          icon={Wifi}
          label="Wired"
          active={true}
          onClick={() => {}}
          hasChevron
        />
        <TogglePill
          icon={Bluetooth}
          label="Bluetooth"
          active={false}
          onClick={() => {}}
          hasChevron
        />
        <TogglePill
          icon={settings.isDarkTheme ? Moon : Sun}
          label="Dark Style"
          active={settings.isDarkTheme}
          onClick={() => updateSettings({ isDarkTheme: !settings.isDarkTheme })}
        />
        <TogglePill
          icon={Sun}
          label="Auto-hide Dock"
          active={settings.dockAutoHide}
          onClick={() =>
            updateSettings({ dockAutoHide: !settings.dockAutoHide })
          }
        />
        <TogglePill
          icon={Shield}
          label="Do Not Disturb"
          active={false}
          onClick={() => {}}
        />
        <TogglePill
          icon={Settings}
          label="Airplane Mode"
          active={false}
          onClick={() => {}}
        />
      </div>
    </motion.div>
  );
};

export const TopBar = () => {
  const [time, setTime] = useState(new Date());
  const [isQuickSettingsOpen, setIsQuickSettingsOpen] = useState(false);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const activeWorkspace = useShellStore((s) => s.activeWorkspace);
  const setWorkspace = useShellStore((s) => s.setWorkspace);
  const toggleOverview = useShellStore((s) => s.toggleOverview);
  const windows = useShellStore((s) => s.windows);

  const calendarRef = useRef<HTMLDivElement>(null);
  const calendarTriggerRef = useRef<HTMLDivElement>(null);
  const quickSettingsRef = useRef<HTMLDivElement>(null);
  const quickSettingsTriggerRef = useRef<HTMLDivElement>(null);

  // Dynamic workspaces: derived from window usage; hide the indicator when < 2
  const workspaceCount = getWorkspaceCount(windows, activeWorkspace);

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Close panels when the user clicks anywhere outside of them
  useEffect(() => {
    const handleMouseDown = (e: MouseEvent) => {
      const target = e.target as Node;

      if (
        isCalendarOpen &&
        calendarRef.current &&
        calendarTriggerRef.current &&
        !calendarRef.current.contains(target) &&
        !calendarTriggerRef.current.contains(target)
      ) {
        setIsCalendarOpen(false);
      }

      if (
        isQuickSettingsOpen &&
        quickSettingsRef.current &&
        quickSettingsTriggerRef.current &&
        !quickSettingsRef.current.contains(target) &&
        !quickSettingsTriggerRef.current.contains(target)
      ) {
        setIsQuickSettingsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleMouseDown);
    return () => document.removeEventListener("mousedown", handleMouseDown);
  }, [isCalendarOpen, isQuickSettingsOpen]);

  return (
    <div className="fixed top-0 left-0 right-0 h-8 bg-[#1e1e1e]/80 backdrop-blur-md flex items-center justify-between px-3 z-[200] text-white text-[13px] font-semibold select-none">
      {/* Left side */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => toggleOverview()}
          className="hover:bg-white/10 px-2 h-6 flex items-center rounded transition-colors"
        >
          Activities
        </button>
        {workspaceCount >= 2 && (
          <div className="flex items-center gap-1.5 ml-2 bg-white/5 px-2 py-1 rounded-full border border-white/5">
            {Array.from({ length: workspaceCount }).map((_, i) => (
              <button
                key={i}
                onClick={(e) => {
                  e.stopPropagation();
                  setWorkspace(i);
                }}
                className={cn(
                  "h-1.5 rounded-full transition-all duration-300",
                  activeWorkspace === i
                    ? "w-6 bg-white"
                    : "w-1.5 bg-white/20 hover:bg-white/40",
                )}
              />
            ))}
          </div>
        )}
      </div>

      {/* Center */}
      <div
        ref={calendarTriggerRef}
        className="absolute left-1/2 -translate-x-1/2 flex items-center h-full cursor-pointer hover:bg-white/10 px-3 transition-colors rounded"
        onClick={() => {
          setIsCalendarOpen(!isCalendarOpen);
          setIsQuickSettingsOpen(false);
        }}
      >
        {format(time, "MMM d  HH:mm")}
      </div>

      <AnimatePresence>
        {isCalendarOpen && (
          <CalendarPanel
            ref={calendarRef}
            isOpen={isCalendarOpen}
            onClose={() => setIsCalendarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Right side */}
      <div className="flex items-center gap-2 relative">
        <div
          ref={quickSettingsTriggerRef}
          className="flex items-center gap-3 px-2 h-7 hover:bg-white/10 rounded transition-colors cursor-pointer"
          onClick={() => {
            setIsQuickSettingsOpen(!isQuickSettingsOpen);
            setIsCalendarOpen(false);
          }}
        >
          <Wifi size={16} strokeWidth={3} />
          <Volume2 size={16} strokeWidth={3} />
          <Battery size={16} strokeWidth={3} />
        </div>

        <AnimatePresence>
          {isQuickSettingsOpen && (
            <QuickSettings
              ref={quickSettingsRef}
              isOpen={isQuickSettingsOpen}
              onClose={() => setIsQuickSettingsOpen(false)}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

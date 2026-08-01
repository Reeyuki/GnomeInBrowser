import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronLeft, ChevronRight, MapPin, Plus, Bell } from "lucide-react";
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  addMonths,
  subMonths,
  startOfWeek,
  endOfWeek,
  formatDistanceToNow,
} from "date-fns";
import { useState, FormEvent } from "react";
import type { Ref } from "react";
import { cn } from "../lib/utils";
import { useShellStore } from "../store/useShellStore";

export const CalendarPanel = ({
  isOpen,
  ref,
}: {
  isOpen: boolean;
  onClose: () => void;
  ref?: Ref<HTMLDivElement>;
}) => {
  const notifications = useShellStore((s) => s.notifications);
  const removeNotification = useShellStore((s) => s.removeNotification);
  const clearNotifications = useShellStore((s) => s.clearNotifications);
  const events = useShellStore((s) => s.events);
  const addCalendarEvent = useShellStore((s) => s.addCalendarEvent);
  const removeCalendarEvent = useShellStore((s) => s.removeCalendarEvent);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [newEventTitle, setNewEventTitle] = useState("");
  const [isAddingEvent, setIsAddingEvent] = useState(false);
  const today = new Date();

  if (!isOpen) return null;

  const selectedDayEvents = events.filter((e) =>
    isSameDay(new Date(e.date), selectedDate),
  );

  const handleAddEvent = (e: FormEvent) => {
    e.preventDefault();
    if (!newEventTitle.trim()) return;
    addCalendarEvent({
      title: newEventTitle,
      date: selectedDate,
    });
    setNewEventTitle("");
    setIsAddingEvent(false);
  };

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(monthStart);
  const calendarStart = startOfWeek(monthStart);
  const calendarEnd = endOfWeek(monthEnd);

  const calendarDays = eachDayOfInterval({
    start: calendarStart,
    end: calendarEnd,
  });

  const nextMonth = () => setCurrentDate(addMonths(currentDate, 1));
  const prevMonth = () => setCurrentDate(subMonths(currentDate, 1));

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: -10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -10, scale: 0.98 }}
      transition={{ duration: 0.12, ease: [0.25, 0.1, 0.25, 1] }}
      className="absolute top-10 left-1/2 -translate-x-1/2 w-[720px] max-h-[580px] bg-[#38373b]/95 backdrop-blur-2xl border border-white/10 rounded-[25px] shadow-2xl flex overflow-hidden z-[210]"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Left Column: Notifications */}
      <div className="flex-1 p-5 flex flex-col border-r border-white/5 overflow-hidden">
        <div className="flex-1 overflow-y-auto pr-2">
          {notifications.length > 0 ? (
            <div className="space-y-4">
              <AnimatePresence initial={false}>
                {notifications.map((n) => (
                  <motion.div
                    key={n.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="bg-[#504f54] rounded-[16px] p-4 relative group"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        {n.appIcon ? (
                          <img
                            src={n.appIcon}
                            alt=""
                            className="w-4 h-4 object-contain"
                          />
                        ) : (
                          <div className="w-4 h-4 bg-[#a6a6a8] rotate-45 rounded-[2px]" />
                        )}
                        <span className="text-[13px] font-bold text-white">
                          {n.title}
                        </span>
                        <span className="text-[12px] text-[#a6a6a8]">
                          {formatDistanceToNow(n.timestamp, {
                            addSuffix: true,
                          })}
                        </span>
                      </div>
                      <button
                        onClick={() => removeNotification(n.id)}
                        className="w-6 h-6 rounded-full bg-[#605f64] flex items-center justify-center hover:bg-[#706f74] transition-colors"
                      >
                        <X size={12} className="text-white" />
                      </button>
                    </div>
                    <div className="text-[14px] text-white">{n.body}</div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-[#a6a6a8] opacity-50 space-y-4">
              <Bell size={64} strokeWidth={1.5} />
              <span className="text-[15px] font-bold">No Notifications</span>
            </div>
          )}
        </div>

        {notifications.length > 0 && (
          <div className="mt-4">
            <button
              onClick={clearNotifications}
              className="bg-[#4b4a4e] text-white text-[13px] font-bold px-5 py-2 rounded-full hover:bg-[#5b5a5e] transition-colors shadow-lg shadow-black/20"
            >
              Clear
            </button>
          </div>
        )}
      </div>

      {/* Right Column: Calendar & Widgets */}
      <div className="w-[320px] p-4 bg-[#353538] flex flex-col gap-4 overflow-y-auto scrollbar-none">
        {/* Date Info */}
        <div>
          <div className="text-[#a6a6a8] text-[12px] font-semibold leading-tight">
            {format(selectedDate, "EEEE")}
          </div>
          <div className="text-white text-[18px] font-extrabold leading-tight">
            {format(selectedDate, "MMMM d yyyy")}
          </div>
        </div>

        {/* Calendar Section */}
        <div className="space-y-2">
          <div className="flex items-center justify-between px-1">
            <button
              onClick={prevMonth}
              className="text-white hover:bg-white/10 p-1 rounded-full transition-colors"
            >
              <ChevronLeft size={16} />
            </button>
            <span className="text-[13px] font-bold text-white uppercase tracking-wider">
              {format(currentDate, "MMMM")}
            </span>
            <button
              onClick={nextMonth}
              className="text-white hover:bg-white/10 p-1 rounded-full transition-colors"
            >
              <ChevronRight size={16} />
            </button>
          </div>

          <div className="grid grid-cols-7 text-center gap-y-0.5">
            {["S", "M", "T", "W", "T", "F", "S"].map((day) => (
              <div
                key={day}
                className="text-[10px] font-bold text-[#a6a6a8] mb-1"
              >
                {day}
              </div>
            ))}
            {calendarDays.map((day, i) => {
              const isToday = isSameDay(day, today);
              const isSelected = isSameDay(day, selectedDate);
              const isCurrentMonth = isSameMonth(day, monthStart);

              return (
                <div
                  key={i}
                  className="flex items-center justify-center aspect-square"
                >
                  <button
                    onClick={() => setSelectedDate(day)}
                    className={cn(
                      "w-9 h-9 flex items-center justify-center rounded-full text-[14px] transition-all",
                      isSelected
                        ? "bg-[#3584e4] text-white font-bold shadow-md shadow-blue-500/20"
                        : isToday
                          ? "border-2 border-[#3584e4] text-[#3584e4] font-bold hover:bg-[#3584e4]/10"
                          : isCurrentMonth
                            ? "text-white font-bold hover:bg-white/10"
                            : "text-[#88878b] hover:bg-white/5",
                    )}
                  >
                    {format(day, "d")}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Widget Cards */}
        <div className="space-y-3">
          <div className="bg-[#4b4a4e] p-3 rounded-[12px] space-y-2">
            <div className="flex items-center justify-between">
              <div className="text-[#a6a6a8] text-[12px] font-bold uppercase tracking-tight">
                {isSameDay(selectedDate, today)
                  ? "Today"
                  : format(selectedDate, "MMM d")}
              </div>
            </div>

            <div className="space-y-2 max-h-[120px] overflow-y-auto pr-1 scrollbar-thin">
              {selectedDayEvents.length > 0 ? (
                selectedDayEvents.map((event) => (
                  <div
                    key={event.id}
                    className="flex items-center justify-between group/event"
                  >
                    <div className="text-white text-[13px] font-medium truncate flex-1">
                      {event.title}
                    </div>
                    <button
                      onClick={() => removeCalendarEvent(event.id)}
                      className="opacity-0 group-hover/event:opacity-100 p-1 hover:bg-white/10 rounded transition-all text-[#a6a6a8]"
                    >
                      <X size={12} />
                    </button>
                  </div>
                ))
              ) : (
                <div className="text-[#88878b] text-[13px] italic">
                  No Events
                </div>
              )}
            </div>

            {isAddingEvent ? (
              <form onSubmit={handleAddEvent} className="mt-2 flex gap-2">
                <input
                  type="text"
                  placeholder="New Event..."
                  autoFocus
                  value={newEventTitle}
                  onChange={(e) => setNewEventTitle(e.target.value)}
                  onBlur={() => !newEventTitle && setIsAddingEvent(false)}
                  className="flex-1 bg-black/20 border border-white/5 rounded px-2 py-1 text-[12px] text-white outline-none focus:border-blue-500/50 transition-colors"
                />
                <button
                  type="submit"
                  className="w-6 h-6 flex items-center justify-center bg-blue-600 rounded hover:bg-blue-500 text-white transition-colors"
                >
                  <Plus size={14} />
                </button>
              </form>
            ) : (
              <button
                onClick={() => setIsAddingEvent(true)}
                className="w-full text-left text-[#88878b] text-[12px] hover:text-white transition-colors mt-2 font-medium"
              >
                + Add Event...
              </button>
            )}
          </div>

          <button className="w-full bg-[#4b4a4e] p-2.5 rounded-[12px] flex items-center gap-3 hover:bg-[#555458] transition-colors group">
            <div className="w-4 h-4 flex items-center justify-center text-white/50 group-hover:text-white transition-colors">
              <Plus size={14} />
            </div>
            <span className="text-white text-[12px] font-bold text-left">
              Add World Clocks...
            </span>
          </button>

          <button className="w-full bg-[#4b4a4e] p-2.5 rounded-[12px] flex items-center gap-3 hover:bg-[#555458] transition-colors group">
            <div className="w-4 h-4 flex items-center justify-center text-white/50 group-hover:text-white transition-colors">
              <MapPin size={14} />
            </div>
            <span className="text-white text-[12px] font-bold text-left">
              Select Weather Location...
            </span>
          </button>
        </div>
      </div>
    </motion.div>
  );
};

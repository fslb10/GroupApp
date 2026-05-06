import {
  format,
  formatDistanceToNow,
  isSameDay,
  isToday,
  isTomorrow,
  isYesterday,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  addMonths,
  subMonths,
} from "date-fns";

export {
  format,
  formatDistanceToNow,
  isSameDay,
  isToday,
  isTomorrow,
  isYesterday,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  addMonths,
  subMonths,
};

export function formatDateLabel(date: Date) {
  if (isToday(date)) return `Today · ${format(date, "EEE, MMM d")}`;
  if (isTomorrow(date)) return `Tomorrow · ${format(date, "EEE, MMM d")}`;
  if (isYesterday(date)) return `Yesterday · ${format(date, "EEE, MMM d")}`;
  return format(date, "EEE, MMM d");
}

export function formatTimeRange(start: Date, end: Date | null | undefined) {
  if (!end) return format(start, "h:mm a");
  if (isSameDay(start, end)) {
    return `${format(start, "h:mm a")} – ${format(end, "h:mm a")}`;
  }
  return `${format(start, "MMM d, h:mm a")} – ${format(end, "MMM d, h:mm a")}`;
}

export function formatChatTime(date: Date) {
  if (isToday(date)) return format(date, "h:mm a");
  if (isYesterday(date)) return `Yesterday ${format(date, "h:mm a")}`;
  return format(date, "MMM d, h:mm a");
}

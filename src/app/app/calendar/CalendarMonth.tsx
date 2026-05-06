"use client";

import Link from "next/link";
import { useMemo } from "react";
import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  format,
  addMonths,
  subMonths,
  isSameDay,
  isToday,
  isSameMonth,
} from "date-fns";

type Item = {
  id: string;
  title: string;
  groupName: string;
  color: string;
  emoji: string;
  status: string;
  date: string;
};

export default function CalendarMonth({
  cursorYM,
  items,
}: {
  cursorYM: string;
  items: Item[];
}) {
  const cursor = new Date(cursorYM + "-01");
  const monthStart = startOfMonth(cursor);
  const monthEnd = endOfMonth(cursor);
  const gridStart = startOfWeek(monthStart, { weekStartsOn: 0 });
  const gridEnd = endOfWeek(monthEnd, { weekStartsOn: 0 });
  const days = useMemo(
    () => eachDayOfInterval({ start: gridStart, end: gridEnd }),
    [gridStart, gridEnd]
  );

  const prevYM = format(subMonths(cursor, 1), "yyyy-MM");
  const nextYM = format(addMonths(cursor, 1), "yyyy-MM");

  return (
    <div className="card p-4 mt-6">
      <div className="flex items-center justify-between mb-3">
        <div className="text-xl font-bold">{format(cursor, "MMMM yyyy")}</div>
        <div className="flex gap-2">
          <Link
            className="btn btn-secondary"
            href={`/app/calendar?m=${prevYM}`}
            aria-label="Previous month"
          >
            ←
          </Link>
          <Link
            className="btn btn-secondary"
            href={`/app/calendar?m=${format(new Date(), "yyyy-MM")}`}
          >
            Today
          </Link>
          <Link
            className="btn btn-secondary"
            href={`/app/calendar?m=${nextYM}`}
            aria-label="Next month"
          >
            →
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-7 text-[0.7rem] uppercase font-bold text-[color:var(--muted)] tracking-wider mb-1">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
          <div key={d} className="px-2 py-1 text-center">
            {d}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {days.map((day) => {
          const dayItems = items.filter((it) =>
            isSameDay(new Date(it.date), day)
          );
          const inMonth = isSameMonth(day, cursor);
          const today = isToday(day);
          return (
            <div
              key={day.toISOString()}
              className="rounded-lg p-1.5 min-h-[88px] flex flex-col"
              style={{
                background: today
                  ? "color-mix(in oklab, var(--accent) 10%, var(--card))"
                  : "var(--card)",
                border: "1px solid var(--border)",
                opacity: inMonth ? 1 : 0.45,
              }}
            >
              <div
                className="text-xs font-bold mb-1"
                style={{ color: today ? "var(--accent)" : undefined }}
              >
                {format(day, "d")}
              </div>
              <div className="grid gap-1 flex-1">
                {dayItems.slice(0, 3).map((it, i) => (
                  <Link
                    key={`${it.id}-${i}`}
                    href={`/app/outings/${it.id}`}
                    className="rounded-md px-1.5 py-1 text-[0.7rem] font-medium truncate"
                    title={`${it.title} · ${it.groupName}`}
                    style={{
                      background:
                        it.status === "confirmed"
                          ? it.color
                          : `color-mix(in oklab, ${it.color} 22%, var(--card))`,
                      color: it.status === "confirmed" ? "white" : it.color,
                      border:
                        it.status === "polling"
                          ? `1px dashed ${it.color}`
                          : "1px solid transparent",
                    }}
                  >
                    {it.emoji} {it.title}
                  </Link>
                ))}
                {dayItems.length > 3 && (
                  <div className="text-[0.65rem] text-[color:var(--muted)] px-1">
                    +{dayItems.length - 3} more
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-3 text-xs mt-4 text-[color:var(--muted)]">
        <span className="inline-flex items-center gap-1">
          <span
            className="inline-block w-3 h-3 rounded-full"
            style={{ background: "var(--accent)" }}
          />
          Confirmed
        </span>
        <span className="inline-flex items-center gap-1">
          <span
            className="inline-block w-3 h-3 rounded-full"
            style={{
              background: "transparent",
              border: "1px dashed var(--accent)",
            }}
          />
          Poll option
        </span>
      </div>
    </div>
  );
}

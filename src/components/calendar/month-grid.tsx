"use client";

import { Plus } from "lucide-react";
import { cn } from "cn";

import { Paper } from "@/components/notebook/paper";
import { MoodAvatar } from "@/components/mood-diary/mood-avatar";
import { MOOD_META } from "@/components/mood-diary/mood.constants";
import { canOpenDay, formatDate, formatDateKey, isSameDay } from "@/lib/date";
import type { DiaryEntryDto } from "@/features/diary/types/diary-entry.types";

const WEEKDAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

interface MonthGridProps {
  days: Date[];
  currentMonth: number;
  today: Date;
  entries: Record<string, DiaryEntryDto>;
  onSelectDay: (date: Date) => void;
}

export function MonthGrid({ days, currentMonth, today, entries, onSelectDay }: MonthGridProps) {
  return (
    <Paper stacked className="overflow-hidden">
      <div className="grid grid-cols-7 border-b border-border/60">
        {WEEKDAY_LABELS.map((label) => (
          <div key={label} className="px-2 py-3 text-center text-xs font-semibold text-muted-foreground">
            {label}
          </div>
        ))}
      </div>

      <div className="grid auto-rows-fr grid-cols-7">
        {days.map((date) => {
          const key = formatDateKey(date);
          const entry = entries[key];
          const meta = entry ? MOOD_META[entry.mood] : null;
          const inCurrentMonth = date.getMonth() === currentMonth;
          const isToday = isSameDay(date, today);
          const isSelectable = inCurrentMonth && canOpenDay(date, today, Boolean(entry));
          const label = [
            formatDate(date, "fullDate"),
            isToday && "today",
            meta ? meta.label : isSelectable && "no page yet",
            entry?.isFavorite && "favorite",
          ]
            .filter(Boolean)
            .join(", ");

          return (
            <button
              key={key}
              type="button"
              disabled={!isSelectable}
              aria-label={label}
              onClick={() => onSelectDay(date)}
              className={cn(
                "group relative flex min-h-20 min-w-0 flex-col gap-1 border-r border-b border-border/40 p-1.5 text-left transition-colors outline-none nth-[7n]:border-r-0 focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-inset disabled:cursor-default sm:p-2 md:min-h-28",
                meta && inCurrentMonth && meta.bgClassSoft,
                !meta && isSelectable && "hover:bg-primary/5",
                !inCurrentMonth && "text-muted-foreground/40",
                inCurrentMonth && !isSelectable && "text-muted-foreground/50",
              )}
            >
              <span className="flex items-center justify-between gap-1">
                <span
                  className={cn(
                    "flex size-7 shrink-0 items-center justify-center rounded-full text-sm font-semibold tabular-nums",
                    isToday ? "bg-primary-hover text-primary-foreground" : isSelectable ? "text-foreground/80" : "text-inherit",
                  )}
                >
                  {date.getDate()}
                </span>
                {entry?.isFavorite && (
                  <span aria-hidden className="pr-0.5 text-xs text-primary-hover">
                    ♥
                  </span>
                )}
              </span>

              {meta && inCurrentMonth ? (
                <span className="flex min-w-0 flex-1 flex-col items-center gap-1 md:items-start">
                  <MoodAvatar
                    mood={meta.value}
                    className="size-7 transition-transform group-hover:-translate-y-0.5 sm:size-8"
                  />
                  {entry?.note && (
                    <span className="hidden text-[0.7rem] leading-snug text-foreground/70 md:line-clamp-2">
                      {entry.note}
                    </span>
                  )}
                </span>
              ) : (
                isSelectable && (
                  <Plus
                    aria-hidden
                    className="absolute right-2 bottom-2 size-4 text-primary-hover opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
                  />
                )
              )}
            </button>
          );
        })}
      </div>
    </Paper>
  );
}

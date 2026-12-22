import { Flame } from "lucide-react";
import { cn } from "cn";

import { Card } from "@/components/ui/card";
import { MoodFace } from "@/components/mood-diary/mood-face";
import { MOOD_META } from "@/components/mood-diary/mood.constants";
import type { Mood } from "@/features/diary/types/mood.types";
import { formatDate, formatDateKey, formatMonthKey, isAfterDay } from "@/lib/date";
import { useDiaryEntries } from "@/features/diary/hooks/use-diary-entries";
import { useMoodStreak } from "@/features/diary/hooks/use-mood-streak";
import { useToday } from "@/lib/hooks/use-today";
import { pluralize } from "@/lib/utils";

interface WeekDay {
  date: Date;
  key: string;
  mood: Mood | null;
}

// Monday → Sunday of the week containing `today`.
function getWeekDates(today: Date): Date[] {
  const mondayOffset = (today.getDay() + 6) % 7;
  return Array.from(
    { length: 7 },
    (_, index) => new Date(today.getFullYear(), today.getMonth(), today.getDate() - mondayOffset + index),
  );
}

export function ThisWeekCard() {
  const today = useToday();
  const todayKey = formatDateKey(today);
  const weekDates = getWeekDates(today);
  const { data: streak } = useMoodStreak(todayKey);

  const { data: firstMonthEntries } = useDiaryEntries(formatMonthKey(weekDates[0]));
  const { data: lastMonthEntries } = useDiaryEntries(formatMonthKey(weekDates[6]));
  const moodByDate = new Map(
    [...(firstMonthEntries ?? []), ...(lastMonthEntries ?? [])].map((entry) => [entry.date, entry.mood]),
  );
  const week: WeekDay[] = weekDates.map((date) => {
    const key = formatDateKey(date);
    return { date, key, mood: moodByDate.get(key) ?? null };
  });
  const pagesThisWeek = week.filter((day) => day.mood !== null).length;

  return (
    <Card className="gap-5 rounded-xl px-5 py-5">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-heading text-2xl text-foreground">This week</h2>
        <p className="text-sm text-muted-foreground">{pluralize(pagesThisWeek, "page")}</p>
      </div>

      <ol aria-label="This week" className="grid grid-cols-7 gap-1 sm:gap-2">
        {week.map((day) => {
          const isToday = day.key === todayKey;
          const isFuture = isAfterDay(day.date, today);
          const meta = day.mood ? MOOD_META[day.mood] : null;
          const weekday = formatDate(day.date, "weekday");
          const status = meta ? meta.label : isFuture ? "Upcoming" : "No page";

          return (
            <li key={day.key} className="flex flex-col items-center gap-1.5">
              <span
                aria-hidden
                className={cn("text-xs font-medium text-muted-foreground", isToday && "text-primary-hover")}
              >
                {weekday.charAt(0)}
              </span>
              <span
                aria-hidden
                className={cn(
                  "flex aspect-square w-full max-w-9 items-center justify-center rounded-full",
                  meta ? meta.bgClass : "bg-muted/60",
                  isFuture && "opacity-40",
                  isToday && "ring-2 ring-primary-hover/60 ring-offset-2 ring-offset-surface",
                )}
              >
                {meta && <MoodFace mood={meta.value} />}
              </span>
              <span className="sr-only">
                {weekday}
                {isToday ? " (today)" : ""}: {status}
              </span>
            </li>
          );
        })}
      </ol>

      {streak && streak.current > 1 && (
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Flame aria-hidden className="size-3.5 text-primary-hover" />
          {streak.current} days in a row
        </p>
      )}
    </Card>
  );
}

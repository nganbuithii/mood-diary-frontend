"use client";

import { Minus, TrendingDown, TrendingUp } from "lucide-react";

import { ErrorState } from "@/components/ui/empty-state";
import { MoodBreakdown } from "@/components/calendar/mood-breakdown";
import { MOOD_META } from "@/components/mood-diary/mood.constants";
import { useMoodStats } from "@/features/diary/hooks/use-mood-stats";
import { formatDate, formatMonthKey, startOfMonth } from "@/lib/date";

interface MonthSummaryProps {
  month: Date;
  today: Date;
}

export function MonthSummary({ month, today }: MonthSummaryProps) {
  const monthKey = formatMonthKey(month);
  const { data: stats, isError, refetch } = useMoodStats(monthKey);
  const monthName = formatDate(month, "month");
  const previousMonthLabel = formatDate(startOfMonth(month, -1), "month");

  return (
    <section
      aria-labelledby="month-summary-title"
      className="flex flex-col gap-4 rounded-3xl bg-surface/90 p-5 shadow-sm ring-1 ring-foreground/5"
    >
      <h2 id="month-summary-title" className="font-heading text-xl text-foreground">
        {monthName} at a glance
      </h2>

      {isError && !stats ? (
        <ErrorState message="Couldn't load this month's summary." onRetry={() => refetch()} className="py-6" />
      ) : !stats ? (
        <div aria-hidden className="flex flex-col gap-3">
          {Array.from({ length: 4 }, (_, index) => (
            <span key={index} className="h-10 animate-pulse rounded-xl bg-muted" />
          ))}
        </div>
      ) : (
        <>
          <dl className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:grid-cols-1">
            <Stat
              label="Pages written"
              value={
                <>
                  {stats.writtenDays}
                  <span className="text-base text-muted-foreground">
                    {" "}
                    / {formatMonthKey(today) === monthKey ? today.getDate() : stats.daysInMonth}
                  </span>
                </>
              }
              note="days so far"
            />
            <Stat
              label="Top vibe"
              value={stats.topMood ? MOOD_META[stats.topMood].label : stats.writtenDays > 0 ? "A mixed bag" : "—"}
              note={
                stats.topMood
                  ? `${stats.moodCounts[stats.topMood]} of ${stats.writtenDays} pages`
                  : stats.writtenDays > 0
                    ? "No single mood came out on top"
                    : "Nothing written yet"
              }
            />
            <Stat
              label="Mood score"
              value={
                <>
                  {stats.averageScore === null ? "—" : stats.averageScore.toFixed(1)}
                  <span className="text-base text-muted-foreground"> / 5</span>
                </>
              }
              note={
                <ScoreTrend
                  current={stats.averageScore}
                  previous={stats.previous.averageScore}
                  previousMonthLabel={previousMonthLabel}
                />
              }
            />
          </dl>

          <div className="flex flex-col gap-2">
            <h3 className="font-heading text-base text-muted-foreground">Mood mix</h3>
            <MoodBreakdown stats={stats} monthLabel={monthName} />
          </div>
        </>
      )}
    </section>
  );
}

function Stat({ label, value, note }: { label: string; value: React.ReactNode; note: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5 border-t border-dashed border-border/60 pt-3 first:border-t-0 first:pt-0 sm:border-t-0 sm:pt-0 lg:border-t lg:pt-3 lg:first:border-t-0 lg:first:pt-0">
      <dt className="font-heading text-sm text-muted-foreground">{label}</dt>
      <dd className="font-heading text-2xl text-foreground tabular-nums">{value}</dd>
      <dd className="text-xs text-muted-foreground">{note}</dd>
    </div>
  );
}

// The arrow and the words carry the direction, so it never relies on color.
function ScoreTrend({
  current,
  previous,
  previousMonthLabel,
}: {
  current: number | null;
  previous: number | null;
  previousMonthLabel: string;
}) {
  if (current === null) return <>Write a page to get a score</>;
  if (previous === null) return <>No {previousMonthLabel} pages to compare</>;

  const delta = Math.round((current - previous) * 10) / 10;
  if (delta === 0) {
    return (
      <span className="inline-flex items-center gap-1">
        <Minus aria-hidden className="size-3.5" /> Same as {previousMonthLabel}
      </span>
    );
  }

  const Icon = delta > 0 ? TrendingUp : TrendingDown;
  return (
    <span className="inline-flex items-center gap-1">
      <Icon aria-hidden className="size-3.5" />
      {delta > 0 ? "Up" : "Down"} {Math.abs(delta).toFixed(1)} from {previousMonthLabel}
    </span>
  );
}

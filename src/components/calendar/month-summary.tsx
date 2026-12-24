"use client";

import { ErrorState } from "@/components/ui/empty-state";
import { Paper } from "@/components/notebook/paper";
import { MoodBreakdown } from "@/components/calendar/mood-breakdown";
import { useMoodStats } from "@/features/diary/hooks/use-mood-stats";
import { formatDate, formatMonthKey } from "@/lib/date";

interface MonthSummaryProps {
  month: Date;
  today: Date;
}

export function MonthSummary({ month, today }: MonthSummaryProps) {
  const monthKey = formatMonthKey(month);
  const { data: stats, isError, refetch } = useMoodStats(monthKey);
  const monthName = formatDate(month, "month");

  return (
    <Paper aria-labelledby="month-summary-title" role="region" className="flex flex-col gap-4 p-5">
      <h2 id="month-summary-title" className="font-heading text-2xl text-foreground">
        {monthName} in wax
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
          <p className="text-muted-foreground">
            <span className="font-heading text-3xl text-foreground tabular-nums">{stats.writtenDays}</span> of{" "}
            {formatMonthKey(today) === monthKey ? `${today.getDate()} days so far` : `${stats.daysInMonth} days`}
          </p>

          <MoodBreakdown stats={stats} monthLabel={monthName} />
        </>
      )}
    </Paper>
  );
}

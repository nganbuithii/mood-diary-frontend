"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { cn } from "cn";

import { ChartTooltip, useMarkTooltip } from "@/components/calendar/chart-tooltip";
import { MOOD_META, MOOD_OPTIONS } from "@/components/mood-diary/mood.constants";
import type { YearSummary } from "@/features/diary/utils/year-summary";
import type { Mood } from "@/features/diary/types/mood.types";
import { formatDate, formatDateKey, isAfterDay } from "@/lib/date";
import { pluralize } from "@/lib/utils";

const DAYS = Array.from({ length: 31 }, (_, index) => index + 1);

interface YearPixelsProps {
  summary: YearSummary;
  moodByDate: Map<string, Mood>;
  today: Date;
}

export function YearPixels({ summary, moodByDate, today }: YearPixelsProps) {
  const router = useRouter();
  const { containerRef, tooltip, bind } = useMarkTooltip();
  const [showTable, setShowTable] = useState(false);
  const { year } = summary;

  return (
    <div className="flex flex-col gap-4">
      {showTable ? (
        <MonthTable summary={summary} />
      ) : (
        <div ref={containerRef} className="relative">
          <div className="grid grid-cols-[2rem_repeat(31,minmax(0,1fr))] gap-[2px] sm:grid-cols-[2.5rem_repeat(31,minmax(0,1fr))] sm:gap-[3px]">
            <span aria-hidden />
            {DAYS.map((day) => (
              <span
                key={day}
                aria-hidden
                className="text-center text-[10px] text-muted-foreground tabular-nums"
              >
                {day === 1 || day % 5 === 0 ? day : ""}
              </span>
            ))}

            {summary.months.map((tally) => {
              const monthDate = new Date(year, tally.month, 1);
              const daysInMonth = new Date(year, tally.month + 1, 0).getDate();
              const topMood = tally.topMood ? `, mostly ${MOOD_META[tally.topMood].label}` : "";

              return (
                <div
                  key={tally.month}
                  role="img"
                  aria-label={`${formatDate(monthDate, "month")}: ${pluralize(tally.pages, "page")}${topMood}`}
                  className="col-span-full grid grid-cols-subgrid items-center"
                >
                  <span aria-hidden className="text-xs text-muted-foreground">
                    {formatDate(monthDate, "shortMonth")}
                  </span>
                  {DAYS.map((day) => {
                    if (day > daysInMonth) return <span key={day} aria-hidden />;
                    const date = new Date(year, tally.month, day);
                    const key = formatDateKey(date);
                    const mood = moodByDate.get(key);
                    const isFuture = isAfterDay(date, today);
                    const label = `${formatDate(date, "weekdayMonthDay")} · ${
                      mood ? MOOD_META[mood].label : isFuture ? "Still ahead" : "No page"
                    }`;

                    return (
                      <span
                        key={day}
                        aria-hidden
                        {...bind(label)}
                        onClick={mood ? () => router.push(`/diary?date=${key}`) : undefined}
                        className={cn(
                          "aspect-square rounded-[2px] sm:rounded-[3px]",
                          mood ? cn(MOOD_META[mood].chartBgClass, "cursor-pointer hover:brightness-110") : "bg-muted",
                          isFuture && "bg-transparent ring-1 ring-border/40 ring-inset",
                        )}
                      />
                    );
                  })}
                </div>
              );
            })}
          </div>
          <ChartTooltip tooltip={tooltip} />
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <ul aria-label="Legend" className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
          {MOOD_OPTIONS.map((mood) => (
            <li key={mood.value} className="flex items-center gap-1.5">
              <span aria-hidden className={cn("size-2.5 rounded-[3px]", mood.chartBgClass)} />
              {mood.label}
            </li>
          ))}
          <li className="flex items-center gap-1.5">
            <span aria-hidden className="size-2.5 rounded-[3px] bg-muted" />
            No page
          </li>
        </ul>
        <button
          type="button"
          aria-pressed={showTable}
          onClick={() => setShowTable((value) => !value)}
          className="rounded-full text-sm text-muted-foreground underline-offset-4 outline-none hover:text-foreground hover:underline focus-visible:ring-2 focus-visible:ring-ring/60"
        >
          {showTable ? "Show as pixels" : "Show as a table"}
        </button>
      </div>
    </div>
  );
}

function MonthTable({ summary }: { summary: YearSummary }) {
  return (
    <table className="w-full text-left text-sm">
      <caption className="sr-only">Pages and moods per month in {summary.year}</caption>
      <thead>
        <tr className="border-b border-border text-xs text-muted-foreground">
          <th scope="col" className="py-1.5 font-medium">Month</th>
          <th scope="col" className="py-1.5 text-right font-medium">Pages</th>
          {MOOD_OPTIONS.map((mood) => (
            <th key={mood.value} scope="col" className="hidden py-1.5 text-right font-medium sm:table-cell">
              {mood.label}
            </th>
          ))}
          <th scope="col" className="py-1.5 pl-4 font-medium">Mostly</th>
        </tr>
      </thead>
      <tbody className="tabular-nums">
        {summary.months.map((tally) => (
          <tr key={tally.month} className="border-b border-border/50">
            <th scope="row" className="py-1.5 font-normal">
              {formatDate(new Date(summary.year, tally.month, 1), "month")}
            </th>
            <td className="py-1.5 text-right">{tally.pages}</td>
            {MOOD_OPTIONS.map((mood) => (
              <td key={mood.value} className="hidden py-1.5 text-right text-muted-foreground sm:table-cell">
                {tally.moodCounts[mood.value]}
              </td>
            ))}
            <td className="py-1.5 pl-4">{tally.topMood ? MOOD_META[tally.topMood].label : "—"}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

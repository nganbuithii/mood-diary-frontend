"use client";

import { useEffect, useState } from "react";

import { PageShell } from "@/components/layout/page-shell";
import { TodayFlow } from "@/components/today/today-flow";
import { ErrorState } from "@/components/ui/empty-state";
import { Spinner } from "@/components/ui/spinner";
import type { Mood } from "@/features/diary/types/mood.types";
import { useDiaryEntries } from "@/features/diary/hooks/use-diary-entries";
import { useWaitingPages } from "@/features/diary/hooks/use-page-returns";
import { useLetters } from "@/features/letters/hooks/use-letters";
import { formatDate, formatDateKey, formatMonthKey } from "@/lib/date";
import { useToday } from "@/lib/hooks/use-today";

export function TodayView({ initialMood }: { initialMood?: Mood }) {
  const today = useToday();
  // A page belongs to the day it was started on, so midnight never pulls it away mid-sentence.
  const [day, setDay] = useState(today);
  const { data: entries, isPending, isError, refetch } = useDiaryEntries(formatMonthKey(day));
  const waiting = useWaitingPages(formatDateKey(day));
  const letters = useLetters();

  useEffect(() => {
    if (initialMood) window.history.replaceState(null, "", "/home");
  }, [initialMood]);

  return (
    <PageShell width="medium" className="gap-6 pb-24">
      <p className="text-center text-sm text-muted-foreground">{formatDate(day, "weekdayMonthDay")}</p>
      {isPending || waiting.isPending || letters.isPending ? (
        <Spinner className="mx-auto my-24" />
      ) : isError && !entries ? (
        <ErrorState message="Couldn't open today's page. Please try again." onRetry={() => refetch()} />
      ) : (
        <TodayFlow
          key={formatDateKey(day)}
          day={day}
          entries={entries ?? []}
          waiting={waiting.data ?? { due: [], hardDay: null }}
          letters={letters.data ?? []}
          initialMood={initialMood}
          onNewDay={() => setDay(today)}
        />
      )}
    </PageShell>
  );
}

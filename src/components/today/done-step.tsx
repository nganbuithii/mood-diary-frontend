"use client";

import Link from "next/link";

import { MonthSeals } from "@/components/mood-diary/month-seals";
import { PageSheet } from "@/components/today/page-sheet";
import { returnNote } from "@/components/today/return-picker";
import { StepTitle } from "@/components/today/step-title";
import { Button } from "@/components/ui/button";
import type { DiaryEntryDto } from "@/features/diary/types/diary-entry.types";
import { returnChoiceOf } from "@/features/diary/utils/page-return";
import { formatDate, formatDateKey, startOfMonth } from "@/lib/date";

interface DoneStepProps {
  entry: DiaryEntryDto;
  entries: DiaryEntryDto[];
  day: Date;
  isJustSaved: boolean;
  onEdit: () => void;
}

export function DoneStep({ entry, entries, day, isJustSaved, onEdit }: DoneStepProps) {
  const firstDay = startOfMonth(day);
  const daysInMonth = new Date(day.getFullYear(), day.getMonth() + 1, 0).getDate();
  const moodByDate = new Map(entries.map((item) => [item.date, item.mood]));
  const seals = Array.from(
    { length: daysInMonth },
    (_, index) => moodByDate.get(formatDateKey(new Date(day.getFullYear(), day.getMonth(), index + 1))) ?? null,
  );

  return (
    <section className="flex flex-col items-center gap-10">
      <StepTitle title="Today is in your diary">{returnNote(returnChoiceOf(entry), day)}</StepTitle>
      <PageSheet page={entry} seal={isJustSaved ? "pressing" : "intact"} />
      <div className="flex flex-wrap justify-center gap-2">
        <Button type="button" size="xl" variant="link" className="text-muted-foreground" onClick={onEdit}>
          Edit today&apos;s page
        </Button>
        <Button
          size="xl"
          variant="link"
          className="text-muted-foreground"
          render={<Link href="/diary">See the month</Link>}
        />
      </div>
      <MonthSeals
        label={`Seals in ${formatDate(day, "month")}`}
        startsOn={firstDay.getDay()}
        days={seals}
        pressing={isJustSaved ? day.getDate() : undefined}
        className="w-full max-w-md"
      />
    </section>
  );
}

"use client";

import Link from "next/link";

import { Envelope } from "@/components/letters/envelope";
import { MonthSeals } from "@/components/mood-diary/month-seals";
import { StepTitle } from "@/components/today/step-title";
import { Button } from "@/components/ui/button";
import type { DiaryEntryDto } from "@/features/diary/types/diary-entry.types";
import { returnAddress, returnChoiceOf, type ReturnChoice } from "@/features/diary/utils/page-return";
import { formatDate, formatDateKey, startOfMonth } from "@/lib/date";

const TITLES: Record<ReturnChoice, string> = {
  month: "See you in a month",
  year: "See you in a year",
  hard: "It will be there when you need it",
  keep: "Kept safe",
};

interface DoneStepProps {
  entry: DiaryEntryDto;
  entries: DiaryEntryDto[];
  day: Date;
  isPressing: boolean;
  onReopen: () => void;
}

export function DoneStep({ entry, entries, day, isPressing, onReopen }: DoneStepProps) {
  const choice = returnChoiceOf(entry);
  const firstDay = startOfMonth(day);
  const daysInMonth = new Date(day.getFullYear(), day.getMonth() + 1, 0).getDate();
  const moodByDate = new Map(entries.map((item) => [item.date, item.mood]));
  const seals = Array.from(
    { length: daysInMonth },
    (_, index) => moodByDate.get(formatDateKey(new Date(day.getFullYear(), day.getMonth(), index + 1))) ?? null,
  );

  return (
    <section className="flex flex-col items-center gap-12">
      <Envelope
        mood={entry.mood}
        seal={isPressing ? "pressing" : "intact"}
        address={returnAddress(choice, day)}
        className="max-w-lg"
      />
      <StepTitle title={TITLES[choice]}>That&apos;s all for today.</StepTitle>
      <MonthSeals
        label={`Seals in ${formatDate(day, "month")}`}
        startsOn={firstDay.getDay()}
        days={seals}
        pressing={isPressing ? day.getDate() : undefined}
        className="w-full max-w-md"
      />
      <div className="flex flex-wrap justify-center gap-2">
        <Button type="button" size="xl" variant="link" className="text-muted-foreground" onClick={onReopen}>
          Reopen today&apos;s page
        </Button>
        <Button
          size="xl"
          variant="link"
          className="text-muted-foreground"
          render={<Link href="/diary">See the month</Link>}
        />
      </div>
    </section>
  );
}

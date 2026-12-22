import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { formatDate, startOfMonth } from "@/lib/date";

interface CalendarHeaderProps {
  month: Date;
  isCurrentMonth: boolean;
  onPrev: () => void;
  onNext: () => void;
  onToday: () => void;
}

export function CalendarHeader({ month, isCurrentMonth, onPrev, onNext, onToday }: CalendarHeaderProps) {
  const previousLabel = formatDate(startOfMonth(month, -1), "month");
  const nextLabel = formatDate(startOfMonth(month, 1), "month");

  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div className="flex flex-col">
        <Link
          href={`/year/${month.getFullYear()}`}
          className="w-fit rounded-full text-sm font-semibold text-primary-hover tabular-nums underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring/60"
        >
          {month.getFullYear()} <span className="font-normal text-muted-foreground">· See the whole year</span>
        </Link>
        <h1 className="font-heading text-5xl leading-none text-foreground sm:text-6xl">{formatDate(month, "month")}</h1>
      </div>

      <nav aria-label="Months" className="flex items-center gap-1">
        <Button type="button" variant="ghost" className="rounded-full text-muted-foreground" onClick={onPrev}>
          <ChevronLeft data-icon="inline-start" />
          {previousLabel}
        </Button>
        {!isCurrentMonth && (
          <Button type="button" variant="outline" className="rounded-full" onClick={onToday}>
            This month
          </Button>
        )}
        <Button type="button" variant="ghost" className="rounded-full text-muted-foreground" onClick={onNext}>
          {nextLabel}
          <ChevronRight data-icon="inline-end" />
        </Button>
      </nav>
    </header>
  );
}

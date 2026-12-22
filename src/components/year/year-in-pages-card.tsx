"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { useToday } from "@/lib/hooks/use-today";

// The recap earns a spot on Today only around the turn of the year.
function recapYear(today: Date) {
  if (today.getMonth() === 11) return today.getFullYear();
  if (today.getMonth() === 0) return today.getFullYear() - 1;
  return null;
}

export function YearInPagesCard() {
  const year = recapYear(useToday());
  if (year === null) return null;

  return (
    <Link
      href={`/year/${year}`}
      className="group flex items-center justify-between gap-4 rounded-xl border border-border/70 bg-surface px-5 py-4 outline-none hover:border-primary-hover/60 focus-visible:ring-2 focus-visible:ring-ring/60"
    >
      <span className="flex flex-col gap-0.5">
        <span className="text-xs font-semibold text-primary-hover">Year in pages</span>
        <span className="font-heading text-2xl text-foreground">Look back on {year}</span>
      </span>
      <ArrowRight aria-hidden className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
    </Link>
  );
}

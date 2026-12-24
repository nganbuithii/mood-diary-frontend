import { cn } from "cn";

import { MOOD_META } from "@/components/mood-diary/mood.constants";
import { WaxSeal } from "@/components/mood-diary/wax-seal";
import type { Mood } from "@/features/diary/types/mood.types";

interface MonthSealsProps {
  label: string;
  /** Weekday the month starts on, 0 for Sunday. */
  startsOn: number;
  days: (Mood | null)[];
  /** Day of the month whose seal is being pressed right now. */
  pressing?: number;
  className?: string;
}

export function MonthSeals({ label, startsOn, days, pressing, className }: MonthSealsProps) {
  return (
    <ol aria-label={label} className={cn("grid grid-cols-7 gap-1.5 sm:gap-3", className)}>
      {days.map((mood, index) => (
        <li
          key={index}
          style={index === 0 ? { gridColumnStart: startsOn + 1 } : undefined}
          className="grid aspect-square place-items-center text-xs text-muted-foreground tabular-nums"
        >
          {mood ? (
            <>
              <WaxSeal mood={mood} state={pressing === index + 1 ? "pressing" : "intact"} className="w-full" />
              <span className="sr-only">
                {index + 1}: {MOOD_META[mood].label}
              </span>
            </>
          ) : (
            index + 1
          )}
        </li>
      ))}
    </ol>
  );
}

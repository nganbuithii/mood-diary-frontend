import { cn } from "cn";

import { MOOD_META } from "@/components/mood-diary/mood.constants";
import type { Mood } from "@/features/diary/types/mood.types";

const RULED_PAPER =
  "[background-image:repeating-linear-gradient(to_bottom,transparent_0,transparent_calc(var(--line)-1px),color-mix(in_oklch,var(--border),transparent_45%)_calc(var(--line)-1px),color-mix(in_oklch,var(--border),transparent_45%)_var(--line))]";

function stripGreeting(body: string) {
  return body.replace(/^dear (future )?me,?\s*/i, "");
}

/** The first lines of a read letter, peeking out of its envelope. */
export function LetterPreview({ preview }: { preview: string | null }) {
  return (
    <div aria-hidden className={cn("px-[9%] pt-[7%] [--line:1.2rem]", RULED_PAPER)}>
      <p className="font-hand text-base leading-[var(--line)] text-foreground/80">Dear me,</p>
      {preview && (
        <p className="line-clamp-2 text-xs leading-[var(--line)] whitespace-pre-line text-foreground/65">
          {stripGreeting(preview)}
        </p>
      )}
    </div>
  );
}

function Crease({ className }: { className: string }) {
  return (
    <span aria-hidden className={cn("absolute inset-x-0 h-8 -translate-y-1/2", className)}>
      <span className="absolute inset-0 bg-linear-to-b from-transparent via-foreground/[0.045] to-transparent" />
      <span className="absolute inset-x-0 top-1/2 h-px bg-foreground/[0.07]" />
    </span>
  );
}

interface LetterPaperProps {
  body: string;
  mood: Mood | null;
  writtenOn: string;
  writtenAgo: string;
  unfold?: boolean;
  greeting?: string;
  signOff?: string;
}

/** The full letter, as it reads once opened. The creases show where it was folded into the envelope. */
export function LetterPaper({
  body,
  mood,
  writtenOn,
  writtenAgo,
  unfold = false,
  greeting = "Dear me,",
  signOff = "With love, past you ♡",
}: LetterPaperProps) {
  return (
    <div className={cn("relative mx-auto w-full max-w-xl origin-top", unfold && "motion-safe:animate-letter-unfold")}>
      <div className="relative overflow-hidden rounded-[3px] bg-surface px-6 pt-10 pb-10 shadow-lg ring-1 ring-foreground/10 sm:px-12 sm:pt-12">
        <span aria-hidden className="absolute inset-0 paper-grain" />
        <Crease className="top-1/3" />
        <Crease className="top-2/3" />

        <div className="relative">
          <p className="flex flex-col items-end text-sm text-muted-foreground">
            {writtenOn}
            <span className="text-xs">{writtenAgo}</span>
          </p>

          <div className={cn("mt-6 [--line:2rem]", RULED_PAPER)}>
            <p className="font-hand text-3xl leading-[var(--line)] text-foreground">{greeting}</p>
            <p className="text-base leading-[var(--line)] whitespace-pre-wrap text-foreground">{stripGreeting(body)}</p>
            <p className="mt-[var(--line)] text-right font-hand text-2xl leading-[var(--line)] text-primary-hover">
              {signOff}
            </p>
            {mood && (
              <p className="text-right text-xs leading-[var(--line)] text-muted-foreground">
                (feeling {MOOD_META[mood].label.toLowerCase()} that day)
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

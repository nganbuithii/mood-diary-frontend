import { useEffect, useState, type ReactNode } from "react";
import { cn } from "cn";

import { MoodAvatar } from "@/components/mood-diary/mood-avatar";
import { MOOD_META } from "@/components/mood-diary/mood.constants";
import type { Mood } from "@/features/diary/types/mood.types";
import { usePrefersReducedMotion } from "@/lib/hooks/use-prefers-reduced-motion";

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

/** A folded letter seen from behind, the way it sits inside an envelope. */
export function FoldedLetter() {
  return (
    <div aria-hidden className={cn("absolute inset-0", PAPER_TONE)}>
      <span className="absolute inset-0 paper-grain" />
      <span className="absolute inset-x-0 top-[38%] h-px bg-foreground/[0.08]" />
      <span className="absolute inset-x-0 top-[38%] h-[62%] bg-linear-to-b from-foreground/[0.04] to-transparent" />
    </div>
  );
}

function Fold({ className }: { className: string }) {
  return (
    <span aria-hidden className={cn("pointer-events-none absolute inset-x-0", className)}>
      <span className="absolute inset-x-0 top-0 h-px bg-foreground/[0.09]" />
      <span className="absolute inset-x-0 top-px h-px bg-white/70 dark:bg-white/[0.06]" />
    </span>
  );
}

function splitSignOff(signOff: string) {
  const comma = signOff.indexOf(", ");
  return comma === -1 ? [signOff] : [signOff.slice(0, comma + 1), signOff.slice(comma + 2)];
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

const PAPER_TONE = "bg-[color-mix(in_oklch,var(--surface),#f4e7cf_22%)] dark:bg-[color-mix(in_oklch,var(--surface),#f4e7cf_6%)]";
const BACKFACE_HIDDEN = "[backface-visibility:hidden]";

function Sheet({
  body,
  writtenOn,
  greeting,
  signOff,
  className,
}: Pick<LetterPaperProps, "body" | "writtenOn"> & { greeting: string; signOff: string; className?: string }) {
  const [closing, name] = splitSignOff(signOff);

  return (
    <div
      className={cn(
        "relative min-h-[26rem] overflow-hidden rounded-[2px] px-8 py-12 ring-1 ring-foreground/[0.06] sm:min-h-[32rem] sm:px-14 sm:py-14",
        PAPER_TONE,
        className,
      )}
    >
      <span aria-hidden className="pointer-events-none absolute inset-0 paper-grain" />
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-1/3 h-1/3 bg-linear-to-b from-foreground/[0.035] via-transparent to-foreground/[0.02]"
      />
      <Fold className="top-1/3" />
      <Fold className="top-2/3" />

      <div className="relative flex flex-col">
        <p className="self-end font-hand text-xl text-foreground/70">{writtenOn}</p>

        <p className="mt-8 font-hand text-3xl text-foreground">{greeting}</p>
        <p className="mt-4 font-heading text-[1.2rem] leading-8 whitespace-pre-wrap text-foreground/90 sm:text-[1.3rem] sm:leading-9">
          {stripGreeting(body)}
        </p>

        <p className="mt-10 flex flex-col font-hand text-2xl leading-snug text-foreground/85">
          <span>{closing}</span>
          {name && <span className="pl-6">{name}</span>}
        </p>
      </div>
    </div>
  );
}

const UNFOLD_MS = 1950;

const SHEET_SHADOW =
  "shadow-[0_1px_1px_rgb(0_0_0/0.04),0_6px_14px_-4px_rgb(60_40_20/0.12),0_24px_48px_-20px_rgb(60_40_20/0.22)]";

/** One third of the sheet, hinged on its fold line, opening from flat against the middle third. */
function FoldPanel({
  part,
  sheet,
}: {
  part: "top" | "bottom";
  sheet: ReactNode;
}) {
  const isTop = part === "top";
  const clip = isTop ? "[clip-path:inset(0_0_66.667%_0)]" : "[clip-path:inset(66.667%_0_0_0)]";

  return (
    <div
      aria-hidden
      className={cn(
        "absolute inset-0 [transform-style:preserve-3d]",
        isTop ? "z-20 origin-[50%_33.333%] animate-fold-open-top" : "z-10 origin-[50%_66.667%] animate-fold-open-bottom",
      )}
    >
      <div className={cn("absolute inset-0", clip, BACKFACE_HIDDEN)}>
        {sheet}
        <span
          className={cn(
            "absolute inset-0 bg-[rgb(40_25_10)]",
            isTop ? "animate-fold-shade-top" : "animate-fold-shade-bottom",
          )}
        />
      </div>
      <div
        className={cn(
          "absolute inset-x-0 h-1/3 [transform:rotateX(180deg)]",
          isTop ? "top-0" : "bottom-0",
          PAPER_TONE,
          BACKFACE_HIDDEN,
        )}
      >
        <span className="absolute inset-0 paper-grain" />
        <span className="absolute inset-0 bg-foreground/[0.04]" />
      </div>
    </div>
  );
}

/** The full letter, as it reads once opened: a tri-folded sheet with the creases still in it. */
export function LetterPaper({
  body,
  mood,
  writtenOn,
  writtenAgo,
  unfold = false,
  greeting = "Dear me,",
  signOff = "With love, past you ♡",
}: LetterPaperProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [isOpened, setIsOpened] = useState(!unfold);
  const isUnfolding = !isOpened && !prefersReducedMotion;

  useEffect(() => {
    if (!isUnfolding) return;
    const timer = setTimeout(() => setIsOpened(true), UNFOLD_MS);
    return () => clearTimeout(timer);
  }, [isUnfolding]);
  const sheetProps = { body, writtenOn, greeting, signOff };

  return (
    <figure className={cn("m-0 mx-auto flex w-full max-w-xl flex-col gap-4", unfold && "motion-safe:animate-letter-rise")}>
      {isUnfolding ? (
        <div className="relative [perspective:1800px]">
          <Sheet {...sheetProps} className="[clip-path:inset(33.333%_0_33.334%_0)]" />
          <FoldPanel part="bottom" sheet={<Sheet {...sheetProps} />} />
          <FoldPanel part="top" sheet={<Sheet {...sheetProps} />} />
        </div>
      ) : (
        <Sheet {...sheetProps} className={SHEET_SHADOW} />
      )}

      <figcaption className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
        {mood && <MoodAvatar mood={mood} className="size-5" />}
        <span>
          {writtenAgo}
          {mood && ` · feeling ${MOOD_META[mood].label.toLowerCase()}`}
        </span>
      </figcaption>
    </figure>
  );
}

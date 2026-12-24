import { useEffect, useState, type ReactNode } from "react";
import { cn } from "cn";

import { LetterSong } from "@/components/letters/letter-song";
import { SheetShadow } from "@/components/letters/sheet-shadow";
import { WaxSeal } from "@/components/mood-diary/wax-seal";
import { MOOD_META } from "@/components/mood-diary/mood.constants";
import type { Mood } from "@/features/diary/types/mood.types";
import type { Song } from "@/features/songs/types/song.types";
import { usePrefersReducedMotion } from "@/lib/hooks/use-prefers-reduced-motion";

function stripGreeting(body: string) {
  return body.replace(/^dear (future )?me,?\s*/i, "");
}

/** The first lines of a read letter, peeking out of its envelope. */
export function LetterPreview({ preview }: { preview: string | null }) {
  return (
    <div aria-hidden className="px-[9%] pt-[7%]">
      <p className="font-hand text-sm leading-6 text-foreground/85">Dear me,</p>
      {preview && (
        <p className="line-clamp-2 font-hand text-[0.6875rem] leading-6 whitespace-pre-line text-foreground/75">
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
      <span className="absolute inset-x-0 top-[38%] h-px bg-foreground/[0.08]" />
      <span className="absolute inset-x-0 top-[38%] h-[62%] bg-linear-to-b from-foreground/[0.04] to-transparent" />
    </div>
  );
}

function Fold({ className }: { className: string }) {
  return (
    <span aria-hidden className={cn("pointer-events-none absolute inset-x-0", className)}>
      <span className="absolute inset-x-0 top-0 h-px bg-foreground/[0.09]" />
      <span className="absolute inset-x-0 top-px h-px bg-white/45" />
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
  song?: Song | null;
  unfold?: boolean;
  greeting?: string;
  signOff?: string;
}

const PAPER_TONE = "letter-paper";
const BACKFACE_HIDDEN = "[backface-visibility:hidden]";

function Creases({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn("pointer-events-none absolute inset-0", className)}>
      <span className="absolute inset-x-0 top-1/3 h-1/3 bg-linear-to-b from-foreground/[0.035] via-transparent to-foreground/[0.02]" />
      <Fold className="top-1/3" />
      <Fold className="top-2/3" />
    </span>
  );
}

function Sheet({
  creases,
  body,
  writtenOn,
  greeting,
  signOff,
  className,
}: Pick<LetterPaperProps, "body" | "writtenOn"> & { greeting: string; signOff: string; creases?: ReactNode; className?: string }) {
  const [closing, name] = splitSignOff(signOff);

  return (
    <div
      className={cn(
        "relative min-h-[26rem] overflow-hidden rounded-[2px] px-8 py-12 sm:min-h-[32rem] sm:px-14 sm:py-14",
        PAPER_TONE,
        className,
      )}
    >
      {creases}

      <div className="relative flex flex-col">
        <p className="self-end font-hand text-sm leading-8 text-foreground/80 sm:text-base">{writtenOn}</p>

        <p className="mt-6 font-hand text-2xl leading-relaxed">{greeting}</p>
        <p className="mt-3 font-hand text-base leading-9 break-words whitespace-pre-wrap sm:text-lg sm:leading-10">
          {stripGreeting(body)}
        </p>

        <p className="mt-10 flex flex-col font-hand text-lg leading-10 sm:text-xl">
          <span>{closing}</span>
          {name && <span className="pl-6">{name}</span>}
        </p>
      </div>
    </div>
  );
}

const UNFOLD_MS = 1950;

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
            "absolute inset-0 bg-[rgb(45_28_10)]",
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
        <span className="absolute inset-0 bg-foreground/[0.04]" />
      </div>
    </div>
  );
}

/** The full letter. It unfolds from thirds, then the creases smooth out and leave a flat sheet to read. */
export function LetterPaper({
  body,
  mood,
  writtenOn,
  writtenAgo,
  song,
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
  const foldedProps = { ...sheetProps, creases: <Creases /> };

  return (
    <figure className={cn("m-0 mx-auto flex w-full max-w-xl flex-col gap-10", unfold && "motion-safe:animate-letter-rise")}>
      {isUnfolding ? (
        <div className="relative [perspective:1800px]">
          <Sheet {...foldedProps} className="[clip-path:inset(33.333%_0_33.334%_0)]" />
          <FoldPanel part="bottom" sheet={<Sheet {...foldedProps} />} />
          <FoldPanel part="top" sheet={<Sheet {...foldedProps} />} />
        </div>
      ) : (
        <div className="relative isolate">
          <SheetShadow className={unfold ? "motion-safe:animate-in motion-safe:fade-in motion-safe:duration-700" : undefined} />
          <Sheet
            {...sheetProps}
            creases={unfold && !prefersReducedMotion ? <Creases className="animate-crease-fade" /> : undefined}
          />
        </div>
      )}

      {song && (
        <LetterSong
          song={song}
          className={
            unfold
              ? "motion-safe:animate-in motion-safe:fade-in motion-safe:fill-mode-backwards motion-safe:delay-[1950ms] motion-safe:duration-700"
              : undefined
          }
        />
      )}

      <figcaption className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
        {mood && <WaxSeal mood={mood} className="size-5" />}
        <span>
          {writtenAgo}
          {mood && ` · feeling ${MOOD_META[mood].label.toLowerCase()}`}
        </span>
      </figcaption>
    </figure>
  );
}

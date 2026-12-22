import { cn } from "cn";

import { WaxSeal, type WaxSealState } from "@/components/letters/wax-seal";
import { MOOD_META } from "@/components/mood-diary/mood.constants";
import type { Mood } from "@/features/diary/types/mood.types";

const POCKET = "polygon(0 0, 50% 54%, 100% 0, 100% 100%, 0 100%)";
const FLAP = "polygon(0 0, 100% 0, 52.5% 100%, 47.5% 100%)";

interface EnvelopeProps {
  mood: Mood | null;
  isOpen?: boolean;
  seal?: WaxSealState | "none";
  address?: string;
  isLetterRaised?: boolean;
  /** Animates the opening in sequence: the seal breaks, then the flap lifts, then the letter rises. */
  isOpening?: boolean;
  letterClassName?: string;
  className?: string;
  children?: React.ReactNode;
}

export function Envelope({
  mood,
  isOpen = false,
  seal = isOpen ? "none" : "intact",
  address,
  isLetterRaised = isOpen,
  isOpening = false,
  letterClassName,
  className,
  children,
}: EnvelopeProps) {
  const tint = mood ? MOOD_META[mood].bgClassMuted : "bg-foreground/[0.035]";
  const paper = (extra?: string) => (
    <>
      <span className="absolute inset-0 bg-surface" />
      <span className={cn("absolute inset-0", tint, extra)} />
      <span className="absolute inset-0 paper-grain" />
    </>
  );

  return (
    <div className={cn("relative w-full [container-type:inline-size]", isOpen && "pt-[30%]", className)}>
      <div className="relative aspect-[10/7] w-full [perspective:1200px]">
        <div aria-hidden className="absolute inset-0 overflow-hidden rounded-[6px] shadow-md ring-1 ring-foreground/10">
          {paper("brightness-[0.9]")}
        </div>

        <div
          aria-hidden
          className={cn(
            "absolute inset-x-0 top-0 h-[52%] origin-top drop-shadow-[0_3px_3px_rgb(0_0_0/0.12)] transition-transform duration-500 ease-in-out motion-reduce:transition-none",
            isOpen ? "z-0 [transform:rotateX(180deg)]" : "z-30",
            isOpening && "delay-500",
          )}
        >
          <div className="relative size-full overflow-hidden rounded-t-[6px]" style={{ clipPath: FLAP }}>
            {paper()}
          </div>
        </div>

        <div
          className={cn(
            "absolute inset-x-[7%] top-[6%] bottom-[6%] z-10 overflow-hidden rounded-[3px] bg-surface shadow-sm ring-1 ring-foreground/5 transition-transform duration-700 ease-out motion-reduce:transition-none",
            isLetterRaised && "-translate-y-[42%]",
            isOpening && "delay-1000",
            letterClassName,
          )}
        >
          <span aria-hidden className="absolute inset-0 paper-grain" />
          <div className="relative size-full">{children}</div>
        </div>

        <div aria-hidden className="absolute inset-0 z-20 overflow-hidden rounded-b-[6px]" style={{ clipPath: POCKET }}>
          {paper()}
          <span className="absolute inset-0 bg-foreground/[0.04]" style={{ clipPath: "polygon(0 0, 50% 54%, 0 100%)" }} />
          <span className="absolute inset-0 bg-foreground/[0.04]" style={{ clipPath: "polygon(100% 0, 50% 54%, 100% 100%)" }} />
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full">
            <path d="M0 0 L50 54 L100 0" fill="none" stroke="black" strokeOpacity="0.12" vectorEffect="non-scaling-stroke" />
            <path d="M0 100 L42 60 M100 100 L58 60" fill="none" stroke="black" strokeOpacity="0.07" vectorEffect="non-scaling-stroke" />
          </svg>
        </div>

        {address && (
          <span
            aria-hidden
            className="absolute bottom-[9%] left-1/2 z-20 -translate-x-1/2 font-hand text-[clamp(0.85rem,5.5cqi,1.35rem)] leading-none whitespace-nowrap text-foreground/70"
          >
            {address}
          </span>
        )}

        {seal !== "none" && (
          <WaxSeal
            mood={mood}
            state={seal}
            className="absolute top-[52%] left-1/2 z-40 w-[17%] -translate-x-1/2 -translate-y-1/2"
          />
        )}
      </div>
    </div>
  );
}

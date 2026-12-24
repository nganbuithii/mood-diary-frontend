import { cn } from "cn";

import { WaxSeal, type WaxSealState } from "@/components/mood-diary/wax-seal";
import type { Mood } from "@/features/diary/types/mood.types";

const POCKET = "polygon(0 0, 50% 54%, 100% 0, 100% 100%, 0 100%)";
const FLAP = "polygon(0 0, 100% 0, 52.5% 100%, 47.5% 100%)";
const FOLD = "polygon(0 100%, 46% 53%, 50% 51%, 54% 53%, 100% 100%)";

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
  return (
    <div className={cn("relative w-full [container-type:inline-size]", isOpen && "pt-[37%]", className)}>
      <div className="relative aspect-[10/7] w-full [perspective:1200px]">
        <div aria-hidden className="absolute inset-0 rounded-[5px] bg-envelope-deep shadow-[0_3.2cqi_0_var(--edge)]" />

        <div
          aria-hidden
          className={cn(
            "absolute inset-x-0 top-0 h-[52%] origin-top transition-transform duration-500 ease-in-out motion-reduce:transition-none",
            isOpen ? "z-0 [transform:rotateX(180deg)]" : "z-30",
            isOpening && "delay-500",
          )}
        >
          <div className="absolute inset-x-0 top-0 h-[104%] bg-envelope-deep" style={{ clipPath: FLAP }} />
          <div className="relative size-full rounded-t-[5px] bg-envelope" style={{ clipPath: FLAP }} />
        </div>

        <div
          className={cn(
            "absolute inset-x-[7%] top-[6%] bottom-[6%] z-10 overflow-hidden rounded-[3px] bg-surface transition-transform duration-700 ease-out motion-reduce:transition-none",
            isLetterRaised && "-translate-y-[42%]",
            isOpening && "delay-1000",
            letterClassName,
          )}
        >
          <div className="relative size-full">{children}</div>
        </div>

        <div aria-hidden className="absolute inset-0 z-20 overflow-hidden rounded-b-[5px]" style={{ clipPath: POCKET }}>
          <span className="absolute inset-0 bg-envelope-shade" />
          <span className="absolute inset-0 bg-envelope" style={{ clipPath: FOLD }} />
        </div>

        {address && (
          <span
            aria-hidden
            className="absolute bottom-[9%] left-1/2 z-20 -translate-x-1/2 max-w-[90%] truncate font-serif text-[clamp(0.7rem,4.2cqi,1.3rem)] leading-tight text-foreground"
          >
            {address}
          </span>
        )}

        {seal !== "none" && (
          <WaxSeal
            mood={mood}
            state={seal}
            className="absolute top-[52%] left-1/2 z-40 w-[19%] -translate-x-1/2 -translate-y-1/2"
          />
        )}
      </div>
    </div>
  );
}

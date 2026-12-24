import { cn } from "cn";

import { WaxSeal, type WaxSealState } from "@/components/mood-diary/wax-seal";
import type { Mood } from "@/features/diary/types/mood.types";

const POCKET = "polygon(0 0, 50% 54%, 100% 0, 100% 100%, 0 100%)";
const FLAP = "polygon(0 0, 100% 0, 53% 97%, 51.5% 100%, 48.5% 100%, 47% 97%)";
const FLAP_INSIDE = "polygon(0 100%, 100% 100%, 53% 3%, 51.5% 0, 48.5% 0, 47% 3%)";
const FOLD = "polygon(0 100%, 46% 53%, 50% 51%, 54% 53%, 100% 100%)";
const LINING =
  "bg-envelope-deep bg-[repeating-linear-gradient(135deg,transparent_0_1.6cqi,var(--envelope-shade)_1.6cqi_1.9cqi)]";

const FLAP_MS = 600;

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
  const flapDelay = isOpening ? 500 : 0;

  return (
    <div className={cn("relative w-full [container-type:inline-size]", isOpen && "pt-[37%]", className)}>
      <div className="relative aspect-[10/7] w-full [perspective:1200px]">
        <span
          aria-hidden
          className="absolute inset-0 rounded-[1.2cqi] shadow-[0_0.4cqi_0.8cqi_var(--shade),0_2.5cqi_4cqi_-0.5cqi_var(--shade-strong)] transition-transform duration-300 ease-out [transform:translate(calc(var(--lean-x,0)*-1.4cqi),calc(var(--lean-y,0)*-1cqi))]"
        />
        <div aria-hidden className={cn("absolute inset-0 rounded-[1.2cqi]", LINING)}>
          <span className="absolute inset-x-0 top-0 h-1/3 rounded-t-[1.2cqi] bg-linear-to-b from-(--shade) to-transparent" />
        </div>

        <div
          aria-hidden
          className={cn(
            "absolute inset-x-0 top-0 h-[54%] origin-top [transform-style:preserve-3d] motion-reduce:transition-none!",
            isOpen ? "z-0 [transform:rotateX(180deg)]" : "z-30",
          )}
          style={{
            transition: `transform ${FLAP_MS}ms ease-in-out ${flapDelay}ms, z-index 0s linear ${flapDelay + FLAP_MS / 2}ms`,
          }}
        >
          <div className="absolute inset-0 [backface-visibility:hidden] [filter:drop-shadow(0_0.25cqi_0_var(--envelope-deep))_drop-shadow(0_1cqi_1cqi_var(--shade-strong))]">
            <div className="paper-grain size-full rounded-t-[1.2cqi] bg-envelope" style={{ clipPath: FLAP }}>
              <span className="absolute inset-0 bg-linear-to-b from-(--gleam) via-transparent to-(--shade-soft)" />
            </div>
          </div>
          <div className="absolute inset-0 [backface-visibility:hidden] [transform:rotateX(180deg)]">
            <div className="paper-grain size-full bg-envelope" style={{ clipPath: FLAP_INSIDE }}>
              <span className={cn("absolute inset-x-[4%] top-[6%] bottom-0", LINING)} style={{ clipPath: FLAP_INSIDE }} />
              <span className="absolute inset-0 bg-linear-to-t from-(--shade) to-transparent to-50%" />
            </div>
          </div>
        </div>

        <div
          className={cn(
            "letter-paper absolute inset-x-[7%] top-[6%] bottom-[6%] z-10 overflow-hidden rounded-[2px] shadow-[0_0_1.2cqi_var(--shade)] transition-transform duration-700 ease-out motion-reduce:transition-none",
            isLetterRaised && "-translate-y-[42%]",
            isOpening && "delay-1000",
            letterClassName,
          )}
        >
          <div className="relative size-full">{children}</div>
        </div>

        <div
          aria-hidden
          className="absolute inset-0 z-20 [filter:drop-shadow(0_-0.2cqi_0_var(--gleam))_drop-shadow(0_-0.5cqi_0.8cqi_var(--shade))]"
        >
          <div className="paper-grain absolute inset-0 rounded-b-[1.2cqi] bg-envelope-shade" style={{ clipPath: POCKET }}>
            <span className="absolute inset-y-0 left-0 w-1/2 bg-linear-to-r from-(--gleam) to-(--shade-soft)" />
            <span className="absolute inset-y-0 right-0 w-1/2 bg-linear-to-l from-(--shade-soft) to-(--shade)" />
          </div>
        </div>
        <div
          aria-hidden
          className="absolute inset-0 z-20 [filter:drop-shadow(0_-0.2cqi_0_var(--gleam))_drop-shadow(0_-0.4cqi_0.7cqi_var(--shade-strong))]"
        >
          <div className="paper-grain absolute inset-0 rounded-b-[1.2cqi] bg-envelope" style={{ clipPath: FOLD }}>
            <span className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-(--shade-soft) to-transparent" />
          </div>
        </div>

        {address && (
          <span
            aria-hidden
            className="absolute bottom-[9%] left-1/2 z-20 max-w-[90%] -translate-x-1/2 truncate font-serif text-[clamp(0.7rem,4.2cqi,1.3rem)] leading-tight text-foreground"
          >
            {address}
          </span>
        )}

        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 z-30 rounded-[1.2cqi] opacity-[var(--light,0)] mix-blend-soft-light transition-opacity duration-300 [background:radial-gradient(circle_at_var(--light-x,50%)_var(--light-y,50%),rgb(255_255_255/0.7),transparent_55%)] motion-reduce:hidden"
        />

        {seal !== "none" && (
          <WaxSeal
            mood={mood}
            state={seal}
            hasRelief
            className="absolute top-[54%] left-1/2 z-40 w-[20%] -translate-x-1/2 -translate-y-1/2 transition-transform duration-300 ease-out [transform:translate(calc(var(--lean-x,0)*0.7cqi),calc(var(--lean-y,0)*0.7cqi))]"
          />
        )}
      </div>
    </div>
  );
}

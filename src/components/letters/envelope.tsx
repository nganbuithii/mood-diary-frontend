import { cn } from "cn";

import { EnvelopeFront } from "@/components/letters/envelope-front";
import { WaxSeal, type WaxSealState } from "@/components/mood-diary/wax-seal";
import type { Mood } from "@/features/diary/types/mood.types";

const POCKET = "polygon(0 0, 50% 54%, 100% 0, 100% 100%, 0 100%)";
const FLAP = "polygon(0 0, 100% 0, 53% 97%, 51.5% 100%, 48.5% 100%, 47% 97%)";
const FLAP_INSIDE = "polygon(0 100%, 100% 100%, 53% 3%, 51.5% 0, 48.5% 0, 47% 3%)";
const FOLD = "polygon(0 100%, 46% 53%, 50% 51%, 54% 53%, 100% 100%)";
const LINING =
  "bg-envelope-deep bg-[repeating-linear-gradient(135deg,transparent_0_1.6cqi,var(--envelope-shade)_1.6cqi_1.9cqi)]";

const FLAP_MS = 600;
const FLIP_MS = 700;
const FACE = "absolute inset-0 [backface-visibility:hidden]";
const STRIPE = "airmail-stripes absolute";

interface EnvelopeProps {
  mood: Mood | null;
  /** The front carries the address and stamp, the back the flap and seal. An open envelope always shows its back. */
  side?: "front" | "back";
  isOpen?: boolean;
  seal?: WaxSealState | "none";
  address?: string;
  from?: string;
  postedOn?: Date;
  postedFrom?: string | null;
  isLetterRaised?: boolean;
  /** Animates the opening in sequence: it turns over, the seal breaks, the flap lifts, the letter rises.
   *  Pass false while closed so the back is ready to turn to. */
  isOpening?: boolean;
  letterClassName?: string;
  className?: string;
  children?: React.ReactNode;
}

export function Envelope({
  mood,
  side = "front",
  isOpen = false,
  seal = isOpen ? "none" : "intact",
  address = "",
  from,
  postedOn,
  postedFrom,
  isLetterRaised = isOpen,
  isOpening,
  letterClassName,
  className,
  children,
}: EnvelopeProps) {
  const flipDelay = isOpening && side === "front" ? FLIP_MS : 0;
  const flapDelay = isOpening ? flipDelay + 500 : 0;
  const showsFront = side === "front" && !isOpen;
  const hasBack = !showsFront || isOpening !== undefined;

  const shadow = (
    <span
      aria-hidden
      className="absolute inset-0 rounded-[1.2cqi] shadow-[0_0.4cqi_0.8cqi_var(--shade),0_2.5cqi_4cqi_-0.5cqi_var(--shade-strong)] transition-transform duration-300 ease-out [transform:translate(calc(var(--lean-x,0)*-1.4cqi),calc(var(--lean-y,0)*-1cqi))]"
    />
  );
  const sheen = (
    <span
      aria-hidden
      className="pointer-events-none absolute inset-0 z-30 rounded-[1.2cqi] opacity-[var(--light,0)] mix-blend-soft-light transition-opacity duration-300 [background:radial-gradient(circle_at_var(--light-x,50%)_var(--light-y,50%),rgb(255_255_255/0.7),transparent_55%)] motion-reduce:hidden"
    />
  );

  return (
    <div className={cn("kraft relative w-full [container-type:inline-size]", isOpen && "pt-[37%]", className)}>
      <div className="relative aspect-[10/7] w-full [perspective:1200px]">
        <div
          className={cn(
            "absolute inset-0 transition-transform duration-700 ease-in-out [transform-style:preserve-3d] motion-reduce:transition-none",
            showsFront && "[transform:rotateY(180deg)]",
          )}
        >
          {hasBack && (
            <div className={cn(FACE, "[perspective:1200px]")}>
              {shadow}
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
                    <span className={cn(STRIPE, "inset-x-0 top-0 h-[2.4cqi]")} />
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
                  isOpening && (flipDelay ? "delay-1700" : "delay-1000"),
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
                  <span className={cn(STRIPE, "inset-y-0 left-0 w-[2.4cqi]")} />
                  <span className={cn(STRIPE, "inset-y-0 right-0 w-[2.4cqi]")} />
                </div>
              </div>
              <div
                aria-hidden
                className="absolute inset-0 z-20 [filter:drop-shadow(0_-0.2cqi_0_var(--gleam))_drop-shadow(0_-0.4cqi_0.7cqi_var(--shade-strong))]"
              >
                <div className="paper-grain absolute inset-0 rounded-b-[1.2cqi] bg-envelope" style={{ clipPath: FOLD }}>
                  <span className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-(--shade-soft) to-transparent" />
                  <span className={cn(STRIPE, "inset-x-0 bottom-0 h-[2.4cqi]")} />
                </div>
              </div>

              {sheen}

              {seal !== "none" && (
                <WaxSeal
                  mood={mood}
                  state={seal}
                  hasRelief
                  className={cn(
                    "absolute top-[54%] left-1/2 z-40 w-[20%] -translate-x-1/2 -translate-y-1/2 transition-transform duration-300 ease-out [transform:translate(calc(var(--lean-x,0)*0.7cqi),calc(var(--lean-y,0)*0.7cqi))]",
                    flipDelay > 0 && "[&_g]:[animation-delay:700ms]",
                  )}
                />
              )}
            </div>
          )}
          {(showsFront || isOpening !== undefined) && (
            <div aria-hidden className={cn(FACE, "[transform:rotateY(180deg)]")}>
              {shadow}
              <EnvelopeFront mood={mood} address={address} from={from} postedOn={postedOn} postedFrom={postedFrom} />
              {sheen}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

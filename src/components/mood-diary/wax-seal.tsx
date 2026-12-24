import { useId, type ReactNode } from "react";
import { cn } from "cn";

import type { Mood } from "@/features/diary/types/mood.types";

const POINTS = 18;

function wobblyCircle(radius: number) {
  const points = Array.from({ length: POINTS }, (_, index) => {
    const angle = (index / POINTS) * Math.PI * 2;
    const r = radius + Math.sin(index * 2.7) * 2.2 + Math.cos(index * 1.3) * 1.6;
    return [50 + r * Math.cos(angle), 50 + r * Math.sin(angle)];
  });
  const mid = (a: number[], b: number[]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2].map((n) => n.toFixed(2)).join(" ");
  const start = mid(points[POINTS - 1], points[0]);
  const curves = points.map((point, index) => `Q ${point.map((n) => n.toFixed(2)).join(" ")} ${mid(point, points[(index + 1) % POINTS])}`);
  return `M ${start} ${curves.join(" ")} Z`;
}

const BLOB = wobblyCircle(46);
const LINE = { fill: "none", strokeWidth: 5, strokeLinecap: "round" } as const;
const HEART = <path stroke="none" d="M50 68C36 58 31 51 31 43c0-6 5-10 10-10 4 0 7 2 9 6 2-4 5-6 9-6 5 0 10 4 10 10 0 8-5 15-19 25z" />;

const MOTIFS: Record<Mood, ReactNode> = {
  VERY_SAD: <path {...LINE} d="M38 36l-5 12M52 34l-5 12M66 36l-5 12M44 56l-5 12M58 56l-5 12" />,
  SAD: <path stroke="none" d="M56 30a21 21 0 1 0 14 31 17 17 0 0 1-14-31z" />,
  NEUTRAL: <path {...LINE} d="M31 43q9.5-8 19 0t19 0M31 58q9.5-8 19 0t19 0" />,
  HAPPY: (
    <>
      <circle stroke="none" cx="50" cy="50" r="9" />
      <path
        {...LINE}
        d="M50 29v5M50 66v5M29 50h5M66 50h5M35 35l3.5 3.5M61.5 61.5l3.5 3.5M65 35l-3.5 3.5M38.5 61.5L35 65"
      />
    </>
  ),
  VERY_HAPPY: HEART,
};
const LEFT_HALF = "0,0 52,0 47,22 55,40 46,58 54,78 48,100 0,100";
const RIGHT_HALF = "52,0 100,0 100,100 48,100 54,78 46,58 55,40 47,22";

const WAX_COLORS: Record<Mood, string> = {
  VERY_SAD: "#45404f",
  SAD: "#2f5c93",
  NEUTRAL: "#a87418",
  HAPPY: "#b13a50",
  VERY_HAPPY: "#6f4793",
};
const CLASSIC_WAX = "#8f1f35";

export function getMoodWax(mood: Mood | null) {
  return mood ? { color: WAX_COLORS[mood], motif: MOTIFS[mood] } : { color: CLASSIC_WAX, motif: HEART };
}

export type WaxSealState = "intact" | "pressing" | "broken";

interface WaxSealProps {
  mood: Mood | null;
  state?: WaxSealState;
  /** Lights the wax like a thick, glossy blob. Used on envelopes. */
  hasRelief?: boolean;
  className?: string;
}

export function WaxSeal({ mood, state = "intact", hasRelief = false, className }: WaxSealProps) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const { color, motif } = getMoodWax(mood);

  const face = hasRelief ? (
    <>
      <path d={BLOB} fill="currentColor" />
      <path d={BLOB} fill={`url(#${id}-dome)`} />
      <path d={BLOB} fill="none" stroke="black" strokeOpacity="0.28" strokeWidth="1.5" />
      <circle cx="50" cy="50" r="34" fill={`url(#${id}-dish)`} />
      <circle cx="50" cy="50" r="34" fill="none" stroke={`url(#${id}-rim)`} strokeWidth="3" />
      <g fill="black" stroke="black" opacity="0.4" transform="translate(1.4 1.8)">
        {motif}
      </g>
      <g fill="white" stroke="white" opacity="0.88">
        {motif}
      </g>
      <path d="M15 36Q24 13 49 10" fill="none" stroke="white" strokeOpacity="0.55" strokeWidth="4.5" strokeLinecap="round" filter={`url(#${id}-soft)`} />
      <ellipse cx="76" cy="83" rx="8" ry="2.4" fill="white" opacity="0.22" transform="rotate(-38 76 83)" filter={`url(#${id}-soft)`} />
    </>
  ) : (
    <>
      <path d={BLOB} fill="black" fillOpacity="0.27" transform="translate(1.5 4)" />
      <path d={BLOB} fill="currentColor" />
      <path d="M14 34Q27 9 54 10" fill="none" stroke="white" strokeOpacity="0.34" strokeWidth="4" strokeLinecap="round" />
      <circle cx="50" cy="50" r="33" fill="black" fillOpacity="0.13" stroke="black" strokeOpacity="0.2" strokeWidth="2" />
      <g fill="white" stroke="white" opacity="0.82">
        {motif}
      </g>
    </>
  );

  return (
    <span aria-hidden className={cn("block aspect-square shrink-0", className)} style={{ color }}>
      <span className={cn("block size-full", state === "pressing" && "motion-safe:animate-stamp-press")}>
        <svg
          viewBox="0 0 100 100"
          className={cn("size-full overflow-visible", hasRelief && "[filter:drop-shadow(0_1px_1px_var(--shade-strong))_drop-shadow(0_4px_5px_var(--shade-strong))]")}
        >
          <defs>
            <clipPath id={`${id}-left`}>
              <polygon points={LEFT_HALF} />
            </clipPath>
            <clipPath id={`${id}-right`}>
              <polygon points={RIGHT_HALF} />
            </clipPath>
            {hasRelief && (
              <>
                <radialGradient id={`${id}-dome`} cx="0.34" cy="0.26" r="0.85">
                  <stop offset="0" stopColor="white" stopOpacity="0.38" />
                  <stop offset="0.4" stopColor="white" stopOpacity="0" />
                  <stop offset="0.65" stopColor="black" stopOpacity="0" />
                  <stop offset="1" stopColor="black" stopOpacity="0.5" />
                </radialGradient>
                <linearGradient id={`${id}-dish`} x1="0.15" y1="0.1" x2="0.85" y2="0.9">
                  <stop offset="0" stopColor="black" stopOpacity="0.36" />
                  <stop offset="1" stopColor="white" stopOpacity="0.1" />
                </linearGradient>
                <linearGradient id={`${id}-rim`} x1="0.15" y1="0.1" x2="0.85" y2="0.9">
                  <stop offset="0" stopColor="black" stopOpacity="0.42" />
                  <stop offset="1" stopColor="white" stopOpacity="0.42" />
                </linearGradient>
                <filter id={`${id}-soft`} x="-30%" y="-30%" width="160%" height="160%">
                  <feGaussianBlur stdDeviation="1.3" />
                </filter>
              </>
            )}
          </defs>

          {state === "broken" ? (
            <>
              <g clipPath={`url(#${id}-left)`} className="origin-center [transform-box:fill-box] motion-safe:animate-seal-break-left">
                {face}
              </g>
              <g clipPath={`url(#${id}-right)`} className="origin-center [transform-box:fill-box] motion-safe:animate-seal-break-right">
                {face}
              </g>
            </>
          ) : (
            face
          )}
        </svg>
      </span>
    </span>
  );
}

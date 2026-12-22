import { useId } from "react";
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
const HEART =
  "M50 64 C38 56 33 49 33 43 C33 37.5 37.5 34 42 34 C45.5 34 48.5 36 50 39 C51.5 36 54.5 34 58 34 C62.5 34 67 37.5 67 43 C67 49 62 56 50 64 Z";
const LEFT_HALF = "0,0 52,0 47,22 55,40 46,58 54,78 48,100 0,100";
const RIGHT_HALF = "52,0 100,0 100,100 48,100 54,78 46,58 55,40 47,22";

const WAX_COLORS: Record<Mood, string> = {
  VERY_SAD: "#34507e",
  SAD: "#3f6b4e",
  NEUTRAL: "#b07f22",
  HAPPY: "#b13a50",
  VERY_HAPPY: "#6f4793",
};
const CLASSIC_WAX = "#9e2a36";

export type WaxSealState = "intact" | "pressing" | "broken";

interface WaxSealProps {
  mood: Mood | null;
  state?: WaxSealState;
  className?: string;
}

export function WaxSeal({ mood, state = "intact", className }: WaxSealProps) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const color = mood ? WAX_COLORS[mood] : CLASSIC_WAX;

  const face = (
    <>
      <path d={BLOB} fill="currentColor" />
      <path d={BLOB} fill={`url(#${id}-light)`} />
      <circle cx="50" cy="50" r="31" fill="black" fillOpacity="0.06" />
      <circle cx="50.8" cy="50.8" r="32" fill="none" stroke="black" strokeOpacity="0.22" strokeWidth="2.4" />
      <circle cx="49.4" cy="49.4" r="32" fill="none" stroke="white" strokeOpacity="0.3" strokeWidth="1.2" />
      <path d={HEART} fill="black" fillOpacity="0.25" transform="translate(1 1)" />
      <path d={HEART} fill="white" fillOpacity="0.28" transform="translate(-0.8 -0.8)" />
      <path d={HEART} fill="currentColor" />
    </>
  );

  return (
    <span aria-hidden className={cn("block aspect-square", className)} style={{ color }}>
      <span className={cn("block size-full", state === "pressing" && "motion-safe:animate-stamp-press")}>
        <svg viewBox="0 0 100 100" className="size-full overflow-visible drop-shadow-[0_2px_2px_rgb(0_0_0/0.25)]">
          <defs>
            <radialGradient id={`${id}-light`} cx="35%" cy="30%" r="75%">
              <stop offset="0" stopColor="white" stopOpacity="0.35" />
              <stop offset="0.5" stopColor="white" stopOpacity="0" />
              <stop offset="1" stopColor="black" stopOpacity="0.2" />
            </radialGradient>
            <clipPath id={`${id}-left`}>
              <polygon points={LEFT_HALF} />
            </clipPath>
            <clipPath id={`${id}-right`}>
              <polygon points={RIGHT_HALF} />
            </clipPath>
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

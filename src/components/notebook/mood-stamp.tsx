import { useId } from "react";
import { cn } from "cn";

import { MOOD_META } from "@/components/mood-diary/mood.constants";
import type { Mood } from "@/features/diary/types/mood.types";
import { formatDate } from "@/lib/date";

const RING_RADIUS = 44;
const RING_PATH = `M ${60 - RING_RADIUS} 60 a ${RING_RADIUS} ${RING_RADIUS} 0 1 1 ${RING_RADIUS * 2} 0 a ${RING_RADIUS} ${RING_RADIUS} 0 1 1 ${-RING_RADIUS * 2} 0`;
const RING_LENGTH = 2 * Math.PI * RING_RADIUS;

interface MoodStampProps {
  mood: Mood;
  date: Date;
  pageNumber?: number | null;
  pressing?: boolean;
  className?: string;
}

// Tilt and ink grain vary by day, so no two stamps land the same way.
export function MoodStamp({ mood, date, pageNumber, pressing = false, className }: MoodStampProps) {
  const meta = MOOD_META[mood];
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const dayIndex = date.getMonth() * 31 + date.getDate();
  const tilt = ((dayIndex * 37) % 15) - 9;
  const ringText = `Dear diary · ${formatDate(date, "shortDate")} · `.toUpperCase();

  return (
    <span
      role="img"
      aria-label={`Stamped ${meta.label} on ${formatDate(date, "longDate")}`}
      className={cn("relative inline-block shrink-0", meta.inkClass, className)}
      style={{ rotate: `${tilt}deg` }}
    >
      {pressing && (
        <span aria-hidden className="absolute inset-0 rounded-full bg-current opacity-0 blur-md motion-safe:animate-ink-bleed" />
      )}
      <span aria-hidden className={cn("block size-full", pressing && "motion-safe:animate-stamp-press")}>
        <svg
          viewBox="0 0 120 120"
          className={cn(
            "size-full opacity-90 mix-blend-multiply dark:mix-blend-screen",
            pressing && "motion-safe:animate-ink-dry",
          )}
        >
          <defs>
            <filter id={`${id}-ink`} x="-5%" y="-5%" width="110%" height="110%">
              <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={dayIndex} result="grain" />
              <feDisplacementMap in="SourceGraphic" in2="grain" scale="2" xChannelSelector="R" yChannelSelector="G" result="rough" />
              <feTurbulence type="fractalNoise" baseFrequency="0.4" numOctaves="3" seed={dayIndex + 1} result="speckle" />
              <feColorMatrix in="speckle" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -1.5 0 0 0 1.95" result="mask" />
              <feComposite in="rough" in2="mask" operator="in" />
            </filter>
            <path id={`${id}-ring`} d={RING_PATH} />
          </defs>

          <g filter={`url(#${id}-ink)`} fill="currentColor" stroke="currentColor">
            <circle cx="60" cy="60" r="55" fill="none" strokeWidth="3" />
            <circle cx="60" cy="60" r="36" fill="none" strokeWidth="1.2" />
            <text stroke="none" fontSize="8.5" fontWeight="700" className="font-sans">
              <textPath href={`#${id}-ring`} textLength={RING_LENGTH} lengthAdjust="spacing">
                {ringText}
              </textPath>
            </text>
            <text x="60" y={pageNumber ? 62 : 66} textAnchor="middle" stroke="none" fontSize="19" fontWeight="700" className="font-heading">
              {meta.label}
            </text>
            {pageNumber ? (
              <text x="60" y="77" textAnchor="middle" stroke="none" fontSize="7.5" fontWeight="700" letterSpacing="1" className="font-sans">
                {`PAGE ${pageNumber}`}
              </text>
            ) : null}
          </g>
        </svg>
      </span>
    </span>
  );
}

"use client";

import { useEffect, useState } from "react";

import { Envelope } from "@/components/letters/envelope";
import type { Mood } from "@/features/diary/types/mood.types";
import { envelopeAddress, deliverAtFor } from "@/features/letters/utils/letter-dates";
import { formatDate } from "@/lib/date";
import { usePrefersReducedMotion } from "@/lib/hooks/use-prefers-reduced-motion";
import { useToday } from "@/lib/hooks/use-today";

type Stage = "folding" | "closing" | "pressing" | "sealed" | "addressed";

const TIMELINE: [Stage, number][] = [
  ["closing", 800],
  ["pressing", 1350],
  ["sealed", 2100],
  ["addressed", 2500],
];
const DONE_AT = 4000;

interface SealingSceneProps {
  mood: Mood | null;
  deliveryDay: Date;
  onSealed: () => void;
  address?: string;
  postedFrom?: string | null;
  greeting?: string;
  recipient?: string;
}

export function SealingScene({
  mood,
  deliveryDay,
  onSealed,
  address,
  postedFrom,
  greeting = "Dear future me,",
  recipient = "you",
}: SealingSceneProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const today = useToday();
  const [stage, setStage] = useState<Stage>(prefersReducedMotion ? "addressed" : "folding");

  useEffect(() => {
    if (prefersReducedMotion) {
      onSealed();
      return;
    }
    const timers = [
      ...TIMELINE.map(([next, at]) => setTimeout(() => setStage(next), at)),
      setTimeout(onSealed, DONE_AT),
    ];
    return () => timers.forEach(clearTimeout);
  }, [prefersReducedMotion, onSealed]);

  const isSealed = stage === "sealed" || stage === "addressed";

  return (
    <section aria-labelledby="sealing-title" className="flex flex-col items-center gap-6 py-10 text-center">
      <h2 id="sealing-title" className="sr-only">
        Sealing your letter
      </h2>
      <Envelope
        mood={mood}
        side={stage === "addressed" ? "front" : "back"}
        isOpen={stage === "folding"}
        isOpening={false}
        isLetterRaised={false}
        seal={stage === "pressing" || isSealed ? "pressing" : "none"}
        address={address ?? envelopeAddress(deliverAtFor(deliveryDay))}
        postedOn={today}
        postedFrom={postedFrom}
        letterClassName={stage === "folding" ? "motion-safe:animate-letter-drop" : undefined}
        className="max-w-sm pt-[37%]"
      >
        <p aria-hidden className="px-[9%] pt-[7%] font-hand text-lg leading-6 text-foreground/85">
          {greeting}
        </p>
      </Envelope>

      <p role="status" className="min-h-12 text-sm text-muted-foreground">
        {isSealed && (
          <span className="flex flex-col items-center gap-1 motion-safe:animate-in motion-safe:fade-in">
            <span className="font-heading text-2xl text-foreground">Sealed</span>
            It&apos;ll find {recipient} on {formatDate(deliveryDay, "weekdayDate")}.
          </span>
        )}
      </p>
    </section>
  );
}

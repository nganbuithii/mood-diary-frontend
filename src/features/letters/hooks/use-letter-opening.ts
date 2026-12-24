import { useEffect, useState } from "react";
import { usePrefersReducedMotion } from "@/lib/hooks/use-prefers-reduced-motion";

const OPENING_MS = 2600;
const REOPENING_MS = 500;

export type OpeningStage = "idle" | "opening" | "done";

/** Paces the envelope turning over, the seal breaking, the flap lifting and the letter rising before the letter itself is shown. */
export function useLetterOpening() {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [stage, setStage] = useState<OpeningStage>("idle");
  const [duration, setDuration] = useState(OPENING_MS);

  useEffect(() => {
    if (stage !== "opening") return;
    const timer = setTimeout(() => setStage("done"), duration);
    return () => clearTimeout(timer);
  }, [stage, duration]);

  return {
    stage,
    start: ({ isReopening = false } = {}) => {
      if (prefersReducedMotion) return;
      setDuration(isReopening ? REOPENING_MS : OPENING_MS);
      setStage("opening");
    },
    reset: () => setStage("idle"),
  };
}

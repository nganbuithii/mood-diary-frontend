import { useEffect, useState } from "react";
import { usePrefersReducedMotion } from "@/lib/hooks/use-prefers-reduced-motion";

export const OPENING_MS = 1900;

export type OpeningStage = "idle" | "opening" | "done";

/** Paces the seal breaking, the flap lifting and the letter rising before the letter itself is shown. */
export function useLetterOpening() {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [stage, setStage] = useState<OpeningStage>("idle");

  useEffect(() => {
    if (stage !== "opening") return;
    const timer = setTimeout(() => setStage("done"), OPENING_MS);
    return () => clearTimeout(timer);
  }, [stage]);

  return {
    stage,
    start: () => {
      if (!prefersReducedMotion) setStage("opening");
    },
    reset: () => setStage("idle"),
  };
}

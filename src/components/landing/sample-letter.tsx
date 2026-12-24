"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { cn } from "cn";

import { Envelope } from "@/components/letters/envelope";
import { Paper } from "@/components/notebook/paper";
import { Button } from "@/components/ui/button";
import { OPENING_MS } from "@/features/letters/hooks/use-letter-opening";
import { usePrefersReducedMotion } from "@/lib/hooks/use-prefers-reduced-motion";

export function SampleLetter() {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [stage, setStage] = useState<"sealed" | "opening" | "open">("sealed");
  const letterRef = useRef<HTMLDivElement>(null);
  const isOpening = stage === "opening";

  useEffect(() => {
    if (stage === "open") letterRef.current?.focus({ preventScroll: true });
    if (stage !== "opening") return;
    const timer = setTimeout(() => setStage("open"), prefersReducedMotion ? 0 : OPENING_MS);
    return () => clearTimeout(timer);
  }, [stage, prefersReducedMotion]);

  if (stage === "open") {
    return (
      <Paper ref={letterRef} role="article" aria-label="Sample letter" tabIndex={-1} className="px-6 py-8 outline-none motion-safe:animate-rise sm:p-12">
        <p className="mb-5 text-sm text-muted-foreground">Sealed in August, for a hard day</p>
        <div className="flex flex-col gap-3.5 font-serif text-lg leading-8 sm:text-xl sm:leading-9">
          <p>Today was good, so I am leaving some of it here for you.</p>
          <p>
            We ate on the steps because the table was covered in Lam&apos;s drawings. Nobody looked at a phone. You
            laughed until you had to sit down.
          </p>
          <p>It was an ordinary day. You get more of those.</p>
        </div>
        <div className="mt-7 border-t border-border pt-6">
          <Button size="xl" className="px-6" render={<Link href="/register">Leave one for yourself</Link>} />
        </div>
      </Paper>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setStage("opening")}
      disabled={isOpening}
      aria-label="Open the sample letter"
      className={cn(
        "block w-full cursor-pointer rounded-[5px] outline-offset-8 outline-primary transition-transform duration-500 focus-visible:outline-3",
        isOpening && "translate-y-[22%] lg:translate-y-[12%]",
      )}
    >
      <Envelope
        mood="HAPPY"
        isOpen={isOpening}
        isOpening={isOpening}
        seal={isOpening ? "broken" : "intact"}
        address="To: you, on a hard day"
        className="pt-[10%]"
      />
    </button>
  );
}

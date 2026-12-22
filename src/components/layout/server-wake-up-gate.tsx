"use client";

import { useEffect, useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useWakeUpServer } from "@/features/health/hooks/use-wake-up-server";
import { SECOND_MS } from "@/lib/constants/time";

export function ServerWarmUp() {
  useWakeUpServer();
  return null;
}

export function ServerWakeUpGate({ children }: { children: ReactNode }) {
  const { isSuccess, isError, isFetching, refetch } = useWakeUpServer();

  if (isSuccess) {
    return <>{children}</>;
  }

  if (isError) {
    return (
      <div className="flex min-h-svh w-full flex-col items-center justify-center gap-4 px-6 text-center">
        <span className="font-heading text-2xl text-foreground">
          Couldn&apos;t reach your diary
        </span>
        <p className="max-w-sm text-sm text-muted-foreground">
          The server didn&apos;t wake up in time. Please try again.
        </p>
        <Button onClick={() => refetch()} disabled={isFetching}>
          {isFetching ? "Retrying..." : "Retry"}
        </Button>
      </div>
    );
  }

  return <WakingUp />;
}

const SHOW_AFTER_MS = 1.5 * SECOND_MS;
const SLOW_AFTER_MS = 8 * SECOND_MS;

function useElapsed(ms: number) {
  const [isPast, setIsPast] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setIsPast(true), ms);
    return () => clearTimeout(timer);
  }, [ms]);
  return isPast;
}

function WakingUp() {
  const isVisible = useElapsed(SHOW_AFTER_MS);
  const isSlow = useElapsed(SLOW_AFTER_MS);

  return (
    <div
      aria-busy
      className={`flex min-h-svh w-full flex-col items-center justify-center gap-4 px-6 text-center transition-opacity duration-500 ${isVisible ? "opacity-100" : "opacity-0"}`}
    >
      <Spinner size="lg" />
      <span className="font-heading text-2xl text-foreground">Opening your diary…</span>
      <p aria-live="polite" className="max-w-sm text-sm text-muted-foreground">
        {isSlow ? "It's been resting for a while. Waking it up can take up to a minute ♡" : "Just a moment."}
      </p>
    </div>
  );
}

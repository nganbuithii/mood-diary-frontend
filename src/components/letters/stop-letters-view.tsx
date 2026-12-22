"use client";

import Link from "next/link";
import { MailX } from "lucide-react";

import { Button } from "@/components/ui/button";
import { PageShell } from "@/components/layout/page-shell";
import { useStopLetters } from "@/features/letters/hooks/use-shared-letter";
import { ApiError, getErrorMessage } from "@/lib/api/http-error";
import { HTTP_STATUS } from "@/lib/api/http-status";

export function StopLettersView({ token }: { token: string }) {
  const stopLetters = useStopLetters(token);
  const isMissing = stopLetters.error instanceof ApiError && stopLetters.error.status === HTTP_STATUS.NOT_FOUND;

  return (
    <PageShell width="narrow" className="items-center gap-5 py-16 text-center">
      <span className="flex size-14 items-center justify-center rounded-full bg-primary/15 text-primary-hover">
        <MailX aria-hidden className="size-6" />
      </span>

      {stopLetters.isSuccess ? (
        <>
          <h1 className="font-heading text-3xl text-foreground">Done. No more letters.</h1>
          <p className="max-w-sm text-sm text-muted-foreground">
            We won&apos;t email you about letters from Mood Diary again, and no one can send new ones to your address.
          </p>
          <Button variant="outline" className="rounded-full" render={<Link href={`/l/${token}`}>Back to the letter</Link>} />
        </>
      ) : (
        <>
          <h1 className="font-heading text-3xl text-foreground">Stop letters from Mood Diary?</h1>
          <p className="max-w-sm text-sm text-muted-foreground">
            You won&apos;t get any more emails from us, and people won&apos;t be able to send you letters through Mood
            Diary. Letters already on their way will still wait for you at their link.
          </p>
          {stopLetters.isError && (
            <p role="alert" className="text-sm text-destructive">
              {isMissing
                ? "This link doesn't match a letter, so there's nothing to stop."
                : getErrorMessage(stopLetters.error, "Couldn't save that. Please try again.")}
            </p>
          )}
          <div className="flex flex-wrap justify-center gap-2">
            <Button
              variant="destructive"
              className="rounded-full"
              disabled={stopLetters.isPending}
              onClick={() => stopLetters.mutate()}
            >
              {stopLetters.isPending ? "Stopping…" : "Stop all letters"}
            </Button>
            <Button variant="ghost" className="rounded-full" render={<Link href={`/l/${token}`}>Never mind</Link>} />
          </div>
        </>
      )}
    </PageShell>
  );
}

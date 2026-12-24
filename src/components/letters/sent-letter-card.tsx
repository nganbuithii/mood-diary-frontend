"use client";

import { useState } from "react";
import { toast } from "sonner";
import { cn } from "cn";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ConfirmBar } from "@/components/ui/confirm-bar";
import { Envelope } from "@/components/letters/envelope";
import { useCancelSentLetter } from "@/features/letters/hooks/use-sent-letters";
import type { SentLetterDto, SentLetterStatus } from "@/features/letters/types/letter.types";
import { timeUntilLabel } from "@/features/letters/utils/letter-dates";
import { getErrorMessage } from "@/lib/api/http-error";
import { formatDate } from "@/lib/date";
import { useToday } from "@/lib/hooks/use-today";

const CAPTION_BY_STATUS: Record<SentLetterStatus, (letter: SentLetterDto, today: Date) => string> = {
  sealed: (letter, today) => `Arrives ${timeUntilLabel(letter.deliverAt, today)}`,
  delivered: (letter) => `Delivered ${formatDate(new Date(letter.deliverAt), "longDate")}`,
  opened: () => "Opened ♡",
};

export function sentLetterRecipient(letter: Pick<SentLetterDto, "recipientName" | "recipientEmail">) {
  return letter.recipientName ?? letter.recipientEmail;
}

export function SentLetterCard({ letter, isNew = false }: { letter: SentLetterDto; isNew?: boolean }) {
  const today = useToday();
  const [now] = useState(Date.now);
  const [isConfirming, setIsConfirming] = useState(false);
  const cancelLetter = useCancelSentLetter();

  const recipient = sentLetterRecipient(letter);
  const canCancel = letter.status === "sealed" && now < new Date(letter.cancellableUntil).getTime();

  const cancel = () =>
    cancelLetter.mutate(letter.id, {
      onSuccess: () => toast(`Your letter to ${recipient} won't be sent.`),
      onError: (error) => {
        setIsConfirming(false);
        toast.error(getErrorMessage(error, "Couldn't cancel the letter. Please try again."));
      },
    });

  return (
    <Card
      className={cn(
        "h-full gap-3 rounded-3xl border-transparent bg-surface/90 p-4 ring-1 ring-foreground/5",
        isNew && "motion-safe:animate-in motion-safe:fade-in motion-safe:zoom-in-95 motion-safe:duration-500",
      )}
    >
      <Envelope
        mood={letter.moodAtWriting}
        address={`To: ${recipient}`}
        postedOn={new Date(letter.createdAt)}
        postedFrom={letter.postedFrom}
        isOpen={letter.status === "opened"}
      />

      <CardContent className="mt-2 flex flex-col gap-1.5 px-1">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-semibold text-foreground">{CAPTION_BY_STATUS[letter.status](letter, today)}</span>
          {isNew && <Badge variant="soft">Just sealed</Badge>}
          {letter.status === "delivered" && <Badge variant="soft">Not opened yet</Badge>}
        </div>

        <span className="truncate text-xs text-muted-foreground">
          Written {formatDate(new Date(letter.createdAt), "longDate")}
          {letter.isAnonymous && " · without your name"}
          {letter.recipientName && ` · ${letter.recipientEmail}`}
        </span>

        {isConfirming ? (
          <ConfirmBar
            className="mt-2"
            tone="destructive"
            message={<>Cancel this letter? {recipient} already knows one is coming, and it won&apos;t arrive.</>}
            confirmLabel="Cancel letter"
            cancelLabel="Keep it"
            pendingLabel="Cancelling…"
            isPending={cancelLetter.isPending}
            onConfirm={cancel}
            onCancel={() => setIsConfirming(false)}
          />
        ) : canCancel ? (
          <Button
            type="button"
            variant="link"
            size="sm"
            className="self-start px-0 text-muted-foreground hover:text-destructive"
            onClick={() => setIsConfirming(true)}
          >
            Cancel · until {formatDate(new Date(letter.cancellableUntil), "longDate")}
          </Button>
        ) : (
          letter.status === "sealed" && (
            <span className="text-xs text-muted-foreground">On its last day of travel, so it can&apos;t be cancelled.</span>
          )
        )}
      </CardContent>
    </Card>
  );
}

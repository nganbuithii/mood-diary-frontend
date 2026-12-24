"use client";

import Link from "next/link";
import { Lock } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { EmptyState, ErrorState } from "@/components/ui/empty-state";
import { Spinner } from "@/components/ui/spinner";
import { PageShell } from "@/components/layout/page-shell";
import { Countdown, useNow } from "@/components/letters/countdown";
import { Envelope } from "@/components/letters/envelope";
import { Tilt } from "@/components/letters/tilt";
import { JourneyTrack } from "@/components/letters/journey-track";
import { FoldedLetter, LetterPaper } from "@/components/letters/opened-letter";
import { ANONYMOUS_SENDER, LETTER_STATUS } from "@/features/letters/constants/letter.constants";
import { useLetterOpening } from "@/features/letters/hooks/use-letter-opening";
import {
  useOpenedSharedLetter,
  useOpenSharedLetter,
  useSharedLetter,
} from "@/features/letters/hooks/use-shared-letter";
import type { SharedLetterDto } from "@/features/letters/types/letter.types";
import { formatOpeningTime } from "@/features/letters/utils/letter-dates";
import { ApiError, getErrorMessage } from "@/lib/api/http-error";
import { HTTP_STATUS } from "@/lib/api/http-status";
import { formatDate, formatRelativeDay } from "@/lib/date";
import { useToday } from "@/lib/hooks/use-today";
import { capitalize } from "@/lib/utils";

export function SharedLetterView({ token }: { token: string }) {
  const today = useToday();
  const { data: letter, isPending, error, refetch } = useSharedLetter(token);
  const { data: opened } = useOpenedSharedLetter(token, { enabled: letter?.status === LETTER_STATUS.OPENED });
  const openLetter = useOpenSharedLetter(token);
  const opening = useLetterOpening();

  const handleOpen = () => {
    opening.start();
    openLetter.mutate(undefined, {
      onError: (openError) => {
        opening.reset();
        toast.error(getErrorMessage(openError, "Couldn't open this letter. Please try again."));
      },
    });
  };

  const isMissing = error instanceof ApiError && error.status === HTTP_STATUS.NOT_FOUND;

  return (
    <PageShell width="narrow" className="max-sm:overflow-x-clip gap-10 py-10">
      {isPending ? (
        <div className="flex justify-center py-24">
          <Spinner />
        </div>
      ) : isMissing ? (
        <EmptyState
          title="This letter isn't here"
          description="The link may be incomplete, or the sender may have decided not to send it after all."
        />
      ) : !letter ? (
        <ErrorState message="Couldn't find your letter. Please try again." onRetry={() => refetch()} />
      ) : opened && opening.stage !== "opening" ? (
        <article>
          <LetterPaper
            unfold={opening.stage === "done"}
            body={opened.body}
            mood={opened.moodAtWriting}
            song={opened.song}
            greeting={`Dear ${opened.recipientName ?? "you"},`}
            signOff={`With love, ${opened.senderName ?? ANONYMOUS_SENDER} ♡`}
            writtenOn={formatDate(new Date(opened.createdAt), "longDate")}
            writtenAgo={`Written ${formatRelativeDay(new Date(opened.createdAt), today)}`}
          />
        </article>
      ) : (
        <ClosedSharedLetter
          letter={letter}
          isOpening={opening.stage === "opening" || openLetter.isPending}
          onOpen={handleOpen}
          onArrived={() => refetch()}
        />
      )}

      {letter && <MoodDiaryInvite senderName={letter.senderName} token={token} />}
    </PageShell>
  );
}

function ClosedSharedLetter({
  letter,
  isOpening,
  onOpen,
  onArrived,
}: {
  letter: SharedLetterDto;
  isOpening: boolean;
  onOpen: () => void;
  onArrived: () => void;
}) {
  const today = useToday();
  const isSealed = letter.status === LETTER_STATUS.SEALED;
  const greeting = letter.recipientName ? `${letter.recipientName}, a` : "A";

  return (
    <section className="flex flex-col items-center gap-6 text-center">
      <button
        type="button"
        onClick={onOpen}
        disabled={isSealed || isOpening}
        aria-label={isSealed ? "This letter is still sealed" : "Break the seal and open this letter"}
        className="group w-full max-w-sm rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring/60 disabled:cursor-default"
      >
        <Tilt disabled={isOpening}>
          <Envelope
            mood={letter.moodAtWriting}
            isOpen={isOpening}
            isOpening={isOpening}
            seal={isOpening ? "broken" : "intact"}
            address={`To: ${letter.recipientName ?? "you"}`}
            from={`From: ${letter.senderName ?? "someone"}`}
            postedOn={new Date(letter.createdAt)}
            postedFrom={letter.postedFrom}
            className="pt-[37%]"
          >
            <FoldedLetter />
          </Envelope>
        </Tilt>
      </button>

      {isSealed ? (
        <SealedCountdown letter={letter} onArrived={onArrived} />
      ) : (
        <div className="flex flex-col items-center gap-1">
          <p className="font-heading text-2xl text-foreground">
            {greeting} letter from {letter.senderName ?? ANONYMOUS_SENDER} has arrived
          </p>
          <p className="text-sm text-muted-foreground">
            Sealed {formatRelativeDay(new Date(letter.createdAt), today)}, on{" "}
            {formatDate(new Date(letter.createdAt), "longDate")}
            {letter.postedFrom && `, in ${letter.postedFrom}`}, and kept safe until today.
          </p>
          <Button type="button" size="lg" className="mt-3" disabled={isOpening} onClick={onOpen}>
            {isOpening ? (
              <>
                <Spinner size="sm" /> Opening…
              </>
            ) : (
              "Break the seal"
            )}
          </Button>
        </div>
      )}
    </section>
  );
}

function SealedCountdown({ letter, onArrived }: { letter: SharedLetterDto; onArrived: () => void }) {
  const now = useNow();

  return (
    <div className="flex w-full flex-col items-center gap-5">
      <div className="flex flex-col items-center gap-1">
        <p className="font-heading text-2xl text-foreground">
          {letter.senderName ?? capitalize(ANONYMOUS_SENDER)} sealed a letter for {letter.recipientName ?? "you"}
        </p>
        <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <Lock aria-hidden className="size-3.5 text-primary-hover" />
          It opens on <span className="font-medium text-foreground">{formatDate(new Date(letter.deliverAt), "longDate")}</span>{" "}
          at {formatOpeningTime()}
        </p>
        <p className="text-xs text-muted-foreground">Keep this link. We&apos;ll also email you that morning.</p>
      </div>

      <Countdown target={letter.deliverAt} now={now} onComplete={onArrived} className="w-full" />

      <JourneyTrack
        createdAt={letter.createdAt}
        deliverAt={letter.deliverAt}
        now={now}
        size="md"
        className="w-full rounded-2xl bg-surface/70 px-4 py-3 ring-1 ring-foreground/5"
      />
    </div>
  );
}

function MoodDiaryInvite({ senderName, token }: { senderName: string | null; token: string }) {
  return (
    <aside className="flex flex-col items-center gap-3 border-t border-border/60 pt-8 text-center">
      <p className="max-w-sm text-sm text-muted-foreground">
        {senderName ? `${senderName} keeps a diary on Mood Diary,` : "This letter was written on Mood Diary,"} a quiet place to
        note how each day feels and write letters to the people you love, or to future you.
      </p>
      <Button variant="outline" render={<Link href="/register">Start your own diary ♡</Link>} />
      {!senderName && (
        <p className="text-xs text-muted-foreground">
          The sender chose not to sign their name. Not welcome?{" "}
          <Link href={`/l/${token}/stop`} className="underline underline-offset-4 hover:text-foreground">
            Stop letters to your address
          </Link>
        </p>
      )}
    </aside>
  );
}

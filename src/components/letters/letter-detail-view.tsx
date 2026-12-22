"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, PenLine, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { cn } from "cn";

import { Button } from "@/components/ui/button";
import { ConfirmBar } from "@/components/ui/confirm-bar";
import { EmptyState, ErrorState } from "@/components/ui/empty-state";
import { Spinner } from "@/components/ui/spinner";
import { BackLink, PageShell } from "@/components/layout/page-shell";
import { Countdown, useNow } from "@/components/letters/countdown";
import { Envelope } from "@/components/letters/envelope";
import { JourneyTrack } from "@/components/letters/journey-track";
import { LetterPaper, LetterPreview } from "@/components/letters/opened-letter";
import { formatDate, formatRelativeDay } from "@/lib/date";
import { LETTER_STATUS } from "@/features/letters/constants/letter.constants";
import {
  useDeleteLetter,
  useLetters,
  useOpenedLetter,
  useOpenLetter,
  useRefreshLetters,
} from "@/features/letters/hooks/use-letters";
import type { LetterSummaryDto } from "@/features/letters/types/letter.types";
import { envelopeAddress, formatOpeningTime } from "@/features/letters/utils/letter-dates";
import { useCurrentUser } from "@/features/auth/hooks/use-current-user";
import { getErrorMessage } from "@/lib/api/http-error";
import { usePrefersReducedMotion } from "@/lib/hooks/use-prefers-reduced-motion";
import { useToday } from "@/lib/hooks/use-today";

const OPENING_MS = 1900;

export function LetterDetailView({ id }: { id: string }) {
  const router = useRouter();
  const today = useToday();
  const { data: letters, isPending, isError, refetch } = useLetters();
  const openLetter = useOpenLetter();
  const deleteLetter = useDeleteLetter();
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const prefersReducedMotion = usePrefersReducedMotion();
  const [openStage, setOpenStage] = useState<"idle" | "opening" | "done">("idle");

  const summary = letters?.find((letter) => letter.id === id);
  const { data: opened } = useOpenedLetter(id);

  useEffect(() => {
    if (openStage !== "opening") return;
    const timer = setTimeout(() => setOpenStage("done"), OPENING_MS);
    return () => clearTimeout(timer);
  }, [openStage]);

  const handleOpen = () => {
    if (!prefersReducedMotion) setOpenStage("opening");
    openLetter.mutate(id, {
      onError: (error) => {
        setOpenStage("idle");
        toast.error(getErrorMessage(error, "Couldn't open this letter. Please try again."));
      },
    });
  };

  const handleDelete = () =>
    deleteLetter.mutate(id, {
      onSuccess: () => {
        toast.success("Letter deleted");
        router.push("/letters");
      },
      onError: (error) => toast.error(getErrorMessage(error, "Couldn't delete this letter. Please try again.")),
    });

  return (
    <PageShell width="narrow" className="gap-6">
      <BackLink href="/letters">Letterbox</BackLink>

      {isPending ? (
        <div className="flex justify-center py-24">
          <Spinner />
        </div>
      ) : isError && !letters ? (
        <ErrorState message="Couldn't open this letter. Please try again." onRetry={() => refetch()} />
      ) : !summary ? (
        <EmptyState
          title="This letter isn't here"
          description="It may have been deleted."
          action={<Button className="rounded-full" render={<Link href="/letters">Back to letterbox</Link>} />}
        />
      ) : opened && openStage !== "opening" ? (
        <article>
          <LetterPaper
            unfold={openStage === "done"}
            body={opened.body}
            mood={opened.moodAtWriting}
            writtenOn={formatDate(new Date(opened.createdAt), "longDate")}
            writtenAgo={`Written ${formatRelativeDay(new Date(opened.createdAt), today)}`}
          />
          <div className="mt-10 flex flex-col items-center gap-2 text-center">
            <p className="text-sm text-muted-foreground">How does it feel to read this today?</p>
            <Button
              size="lg"
              className="rounded-full"
              render={
                <Link href="/letters/new">
                  <PenLine data-icon="inline-start" />
                  Write back to future you
                </Link>
              }
            />
          </div>
        </article>
      ) : (
        <ClosedLetter summary={summary} isOpening={openStage === "opening" || openLetter.isPending} onOpen={handleOpen} />
      )}

      {summary && (
        <div className="flex justify-center">
          {isConfirmingDelete ? (
            <ConfirmBar
              tone="destructive"
              message={
                <>
                  Delete this letter for good?
                  {summary.status === LETTER_STATUS.SEALED && " You'll never get to read it."}
                </>
              }
              confirmLabel="Delete"
              cancelLabel="Keep it"
              isPending={deleteLetter.isPending}
              onConfirm={handleDelete}
              onCancel={() => setIsConfirmingDelete(false)}
            />
          ) : (
            <Button
              type="button"
              variant="ghost"
              className="rounded-full text-muted-foreground hover:text-destructive"
              onClick={() => setIsConfirmingDelete(true)}
            >
              <Trash2 data-icon="inline-start" />
              Delete letter
            </Button>
          )}
        </div>
      )}
    </PageShell>
  );
}

function ClosedLetter({
  summary,
  isOpening,
  onOpen,
}: {
  summary: LetterSummaryDto;
  isOpening: boolean;
  onOpen: () => void;
}) {
  const today = useToday();
  const isSealed = summary.status === LETTER_STATUS.SEALED;
  const wasOpened = summary.status === LETTER_STATUS.OPENED;

  return (
    <section className="flex flex-col items-center gap-6 text-center">
      <button
        type="button"
        onClick={onOpen}
        disabled={isSealed || isOpening}
        aria-label={isSealed ? "This letter is still sealed" : wasOpened ? "Read this letter again" : "Break the seal and open this letter"}
        className="group w-full max-w-sm rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring/60 disabled:cursor-default"
      >
        <Envelope
          mood={summary.moodAtWriting}
          isOpen={wasOpened || isOpening}
          isOpening={isOpening && !wasOpened}
          seal={wasOpened ? "none" : isOpening ? "broken" : "intact"}
          address={wasOpened ? undefined : envelopeAddress(summary.deliverAt)}
          className={cn(
            "pt-[30%] transition-transform",
            !isSealed && !isOpening && "group-hover:-rotate-1 motion-reduce:group-hover:rotate-0",
          )}
        >
          <LetterPreview preview={summary.preview} />
        </Envelope>
      </button>

      {isSealed ? (
        <SealedCountdown summary={summary} />
      ) : (
        <div className="flex flex-col items-center gap-1">
          <p className="font-heading text-xl text-foreground">
            {wasOpened ? "You've read this one before" : "A letter from your past self"}
          </p>
          <p className="text-sm text-muted-foreground">
            Sealed {formatRelativeDay(new Date(summary.createdAt), today)}, on {formatDate(new Date(summary.createdAt), "longDate")}.
          </p>
          <Button type="button" size="lg" className="mt-3 rounded-full" disabled={isOpening} onClick={onOpen}>
            {isOpening ? (
              <>
                <Spinner size="sm" /> Opening…
              </>
            ) : wasOpened ? (
              "Read it again"
            ) : (
              "Break the seal"
            )}
          </Button>
        </div>
      )}
    </section>
  );
}

function SealedCountdown({ summary }: { summary: LetterSummaryDto }) {
  const now = useNow();
  const refreshLetters = useRefreshLetters();
  const email = useCurrentUser().data?.email;

  return (
    <div className="flex w-full flex-col items-center gap-5">
      <div className="flex flex-col items-center gap-1">
        <p className="flex items-center gap-1.5 font-heading text-xl text-foreground">
          <Lock aria-hidden className="size-4 text-primary-hover" />
          Still sealed · no peeking
        </p>
        <p className="text-sm text-muted-foreground">
          It opens on <span className="font-medium text-foreground">{formatDate(new Date(summary.deliverAt), "longDate")}</span> at{" "}
          {formatOpeningTime()}
        </p>
        {email && <p className="text-xs text-muted-foreground">We&apos;ll send a note to {email} when it arrives.</p>}
      </div>

      <Countdown target={summary.deliverAt} now={now} onComplete={refreshLetters} className="w-full" />

      <JourneyTrack
        createdAt={summary.createdAt}
        deliverAt={summary.deliverAt}
        now={now}
        size="md"
        className="w-full rounded-2xl bg-surface/70 px-4 py-3 ring-1 ring-foreground/5"
      />
    </div>
  );
}

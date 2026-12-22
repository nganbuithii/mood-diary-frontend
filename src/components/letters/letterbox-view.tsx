"use client";

import Link from "next/link";
import { PenLine, Send } from "lucide-react";

import { Button } from "@/components/ui/button";
import { EmptyState, ErrorState } from "@/components/ui/empty-state";
import { PageHeader, PageSection, PageShell } from "@/components/layout/page-shell";
import { Envelope } from "@/components/letters/envelope";
import { LetterCard, LetterCardSkeleton, NewLetterTile } from "@/components/letters/letter-card";
import { MailArrivedBanner } from "@/components/letters/mail-arrived-banner";
import { SentLetterCard } from "@/components/letters/sent-letter-card";
import { LETTER_STATUS } from "@/features/letters/constants/letter.constants";
import { useLetters } from "@/features/letters/hooks/use-letters";
import { useSentLetters } from "@/features/letters/hooks/use-sent-letters";
import type { LetterSummaryDto } from "@/features/letters/types/letter.types";
import { pluralize } from "@/lib/utils";

const GRID_CLASS = "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3";

function summaryLine(ready: number, sealed: number, opened: number) {
  return [
    ready > 0 && `${pluralize(ready, "letter")} waiting`,
    sealed > 0 && `${sealed} on the way`,
    opened > 0 && `${opened} read`,
  ]
    .filter(Boolean)
    .join(" · ");
}

interface LetterboxViewProps {
  justSealedId?: string;
  justSentId?: string;
}

export function LetterboxView({ justSealedId, justSentId }: LetterboxViewProps) {
  const { data: letters, isPending, isError, refetch } = useLetters();
  const { data: sentLetters } = useSentLetters();

  const byStatus = (status: LetterSummaryDto["status"]) => letters?.filter((letter) => letter.status === status) ?? [];
  const ready = byStatus(LETTER_STATUS.READY);
  const sealed = byStatus(LETTER_STATUS.SEALED);
  const opened = byStatus(LETTER_STATUS.OPENED);

  return (
    <PageShell>
      <PageHeader
        eyebrow="Letters to future you"
        title="Letterbox"
        description={
          letters?.length
            ? summaryLine(ready.length, sealed.length, opened.length)
            : "Write to yourself today, seal it, and let it find you on the day you choose."
        }
        actions={
          <div className="flex flex-wrap gap-2">
            <Button
              size="lg"
              variant="outline"
              className="rounded-full"
              render={
                <Link href="/letters/new?to=someone">
                  <Send data-icon="inline-start" />
                  Write to someone
                </Link>
              }
            />
            <Button
              size="lg"
              className="rounded-full"
              render={
                <Link href="/letters/new">
                  <PenLine data-icon="inline-start" />
                  Write a letter
                </Link>
              }
            />
          </div>
        }
      />

      {isError ? (
        <ErrorState message="Couldn't open your letterbox. Please try again." onRetry={() => refetch()} />
      ) : isPending ? (
        <div className={GRID_CLASS}>
          {Array.from({ length: 3 }, (_, index) => (
            <LetterCardSkeleton key={index} />
          ))}
        </div>
      ) : letters.length === 0 ? (
        <EmptyState
          illustration={
            <div className="w-full max-w-56 -rotate-3">
              <Envelope mood={null} address="To: future me" />
            </div>
          }
          title="Your letterbox is empty"
          description="Tell future you how today feels: a worry, a hope, a tiny happy thing. It stays sealed until the day you pick."
          action={
            <Button size="lg" className="rounded-full" render={<Link href="/letters/new">Write your first letter</Link>} />
          }
        />
      ) : (
        <>
          {ready.length > 0 && <MailArrivedBanner letters={ready} />}

          <PageSection title="On the way" description="Sealed and travelling to you. No peeking.">
            <div className={GRID_CLASS}>
              {sealed.map((letter) => (
                <LetterCard key={letter.id} letter={letter} isNew={letter.id === justSealedId} />
              ))}
              <NewLetterTile />
            </div>
          </PageSection>

          {opened.length > 0 && (
            <PageSection title="Already read" description="Letters you've opened, kept safe here.">
              <div className={GRID_CLASS}>
                {opened.map((letter) => (
                  <LetterCard key={letter.id} letter={letter} />
                ))}
              </div>
            </PageSection>
          )}
        </>
      )}

      {!!sentLetters?.length && (
        <PageSection
          title="Sent to others"
          description="Letters on their way to someone dear. We'll show when they've been opened."
        >
          <div className={GRID_CLASS}>
            {sentLetters.map((letter) => (
              <SentLetterCard key={letter.id} letter={letter} isNew={letter.id === justSentId} />
            ))}
          </div>
        </PageSection>
      )}
    </PageShell>
  );
}

"use client";

import Link from "next/link";

import { Envelope } from "@/components/letters/envelope";
import { WaxSeal } from "@/components/mood-diary/wax-seal";
import { Paper } from "@/components/notebook/paper";
import { StepTitle } from "@/components/today/step-title";
import { Button } from "@/components/ui/button";
import type { WaitingPageDto } from "@/features/diary/types/page-return.types";
import type { LetterSummaryDto } from "@/features/letters/types/letter.types";
import { envelopeAddress } from "@/features/letters/utils/letter-dates";
import { formatDate, formatRelativeDay, parseDateKey } from "@/lib/date";
import { useToday } from "@/lib/hooks/use-today";

interface MailStepProps {
  page?: WaitingPageDto;
  letter?: LetterSummaryDto;
  isOpening: boolean;
  onOpenPage: (date: string) => void;
  onSkip: () => void;
}

export function MailStep({ page, letter, isOpening, onOpenPage, onSkip }: MailStepProps) {
  if (page) return <ReturnedPage page={page} isOpening={isOpening} onOpenPage={onOpenPage} onSkip={onSkip} />;
  if (letter) return <ArrivedLetter letter={letter} onSkip={onSkip} />;
  return null;
}

function ReturnedPage({
  page,
  isOpening,
  onOpenPage,
  onSkip,
}: Omit<MailStepProps, "letter"> & { page: WaitingPageDto }) {
  const today = useToday();
  const writtenOn = parseDateKey(page.date);

  return (
    <section className="flex flex-col items-center gap-8">
      <StepTitle title="A page from your diary">
        You wrote it {formatRelativeDay(writtenOn, today)} and wanted to read it again.
      </StepTitle>
      <Paper className="flex max-w-md items-center justify-between gap-6 px-6 py-10 motion-safe:animate-rise sm:px-10">
        <p className="font-heading text-2xl text-foreground">{formatDate(writtenOn, "longDate")}</p>
        <WaxSeal mood={page.mood} className="w-16" />
      </Paper>
      <div className="mt-4 flex flex-wrap items-center justify-center gap-4">
        <Button type="button" size="xl" className="px-6" disabled={isOpening} onClick={() => onOpenPage(page.date)}>
          Read it
        </Button>
        <Button type="button" size="xl" variant="link" className="text-muted-foreground" disabled={isOpening} onClick={onSkip}>
          Not today
        </Button>
      </div>
    </section>
  );
}

function ArrivedLetter({ letter, onSkip }: { letter: LetterSummaryDto; onSkip: () => void }) {
  const today = useToday();
  const href = `/letters/${letter.id}`;

  return (
    <section className="flex flex-col items-center gap-8">
      <StepTitle title="A letter has arrived">
        You wrote it to yourself {formatRelativeDay(new Date(letter.createdAt), today)}.
      </StepTitle>
      <Link
        href={href}
        aria-label="Go to your letter"
        className="block w-full max-w-lg rounded-[5px] outline-offset-8 outline-primary focus-visible:outline-3"
      >
        <Envelope
          mood={letter.moodAtWriting}
          address={envelopeAddress(letter.deliverAt)}
          postedOn={new Date(letter.createdAt)}
          postedFrom={letter.postedFrom}
        />
      </Link>
      <div className="mt-4 flex flex-wrap items-center justify-center gap-4">
        <Button size="xl" className="px-6" render={<Link href={href}>Open it</Link>} />
        <Button type="button" size="xl" variant="link" className="text-muted-foreground" onClick={onSkip}>
          Not today
        </Button>
      </div>
    </section>
  );
}

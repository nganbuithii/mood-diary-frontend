"use client";

import Link from "next/link";
import { cn } from "cn";
import { toast } from "sonner";

import { Envelope } from "@/components/letters/envelope";
import { StepTitle } from "@/components/today/step-title";
import { Button } from "@/components/ui/button";
import type { DiaryEntryDto } from "@/features/diary/types/diary-entry.types";
import type { WaitingPageDto } from "@/features/diary/types/page-return.types";
import { useOpenReturnedPage } from "@/features/diary/hooks/use-page-returns";
import { OPENING_MS } from "@/features/letters/hooks/use-letter-opening";
import type { LetterSummaryDto } from "@/features/letters/types/letter.types";
import { envelopeAddress } from "@/features/letters/utils/letter-dates";
import { getErrorMessage } from "@/lib/api/http-error";
import { formatDate, formatRelativeDay, parseDateKey } from "@/lib/date";
import { usePrefersReducedMotion } from "@/lib/hooks/use-prefers-reduced-motion";
import { useToday } from "@/lib/hooks/use-today";

interface MailStepProps {
  page?: WaitingPageDto;
  letter?: LetterSummaryDto;
  isOpening: boolean;
  onOpeningChange: (isOpening: boolean) => void;
  onOpened: (page: DiaryEntryDto) => void;
  onSkip: () => void;
}

export function MailStep({ page, letter, onSkip, ...opening }: MailStepProps) {
  if (page) return <ReturnedPage page={page} onSkip={onSkip} {...opening} />;
  if (letter) return <ArrivedLetter letter={letter} onSkip={onSkip} />;
  return null;
}

const ENVELOPE_LINK = "block w-full max-w-lg rounded-[5px] outline-offset-8 outline-primary focus-visible:outline-3";

function ReturnedPage({
  page,
  isOpening,
  onOpeningChange,
  onOpened,
  onSkip,
}: Omit<MailStepProps, "letter"> & { page: WaitingPageDto }) {
  const today = useToday();
  const prefersReducedMotion = usePrefersReducedMotion();
  const { mutateAsync } = useOpenReturnedPage();
  const writtenOn = parseDateKey(page.date);

  const open = async () => {
    onOpeningChange(true);
    try {
      const wait = new Promise((resolve) => setTimeout(resolve, prefersReducedMotion ? 0 : OPENING_MS));
      const opened = await mutateAsync(page.date);
      await wait;
      onOpened(opened);
    } catch (error) {
      onOpeningChange(false);
      toast.error(getErrorMessage(error, "Couldn't open your page. Please try again."));
    }
  };

  return (
    <section className="flex flex-col items-center gap-8">
      <StepTitle title="You wrote to yourself">
        You sealed this page {formatRelativeDay(writtenOn, today)}. Now it has come back.
      </StepTitle>
      <button type="button" onClick={open} disabled={isOpening} aria-label="Open your page"
        className={cn(ENVELOPE_LINK, "transition-transform duration-500", isOpening && "translate-y-[18%]")}
      >
        <Envelope
          mood={page.mood}
          isOpen={isOpening}
          isOpening={isOpening}
          seal={isOpening ? "broken" : "intact"}
          address={`From: me, ${formatDate(writtenOn, "longDate")}`}
          className="pt-[12%]"
        />
      </button>
      <div className={cn("mt-4 flex flex-wrap items-center justify-center gap-4 transition-opacity", isOpening && "opacity-0")}>
        <Button type="button" size="xl" className="px-6" disabled={isOpening} onClick={open}>
          Open it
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
      <StepTitle title="You wrote to yourself">
        You sealed this letter {formatRelativeDay(new Date(letter.createdAt), today)}. Now it has arrived.
      </StepTitle>
      <Link href={href} aria-label="Go to your letter" className={ENVELOPE_LINK}>
        <Envelope mood={letter.moodAtWriting} address={envelopeAddress(letter.deliverAt)} className="pt-[12%]" />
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

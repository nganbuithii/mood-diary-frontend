import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Envelope } from "@/components/letters/envelope";
import type { LetterSummaryDto } from "@/features/letters/types/letter.types";
import { envelopeAddress } from "@/features/letters/utils/letter-dates";
import { formatDate } from "@/lib/date";

export function MailArrivedBanner({ letters }: { letters: LetterSummaryDto[] }) {
  const [first, ...rest] = letters;

  return (
    <section
      aria-labelledby="mail-arrived"
      className="rounded-xl border border-border/70 bg-surface p-6 sm:p-8"
    >
      <div className="flex flex-col items-center gap-8 sm:flex-row">
        <Link
          href={`/letters/${first.id}`}
          aria-label="Open your letter"
          className="group w-full max-w-60 shrink-0 rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
        >
          <Envelope
            mood={first.moodAtWriting}
            address={envelopeAddress(first.deliverAt)}
            postedOn={new Date(first.createdAt)}
            postedFrom={first.postedFrom}
            className="-rotate-3 transition-transform group-hover:rotate-0 group-hover:scale-105 motion-reduce:transition-none"
          />
        </Link>

        <div className="flex flex-col items-center gap-2 text-center sm:items-start sm:text-left">
          <h2 id="mail-arrived" className="font-heading text-2xl text-foreground sm:text-3xl">
            You&apos;ve got mail
          </h2>
          <p className="text-sm text-muted-foreground">
            {letters.length === 1
              ? `A letter you sealed on ${formatDate(new Date(first.createdAt), "longDate")} just arrived.`
              : `${letters.length} letters from your past self have arrived.`}
          </p>
          <div className="mt-2 flex flex-wrap justify-center gap-2 sm:justify-start">
            <Button size="lg" render={<Link href={`/letters/${first.id}`}>Open it now</Link>} />
            {rest.map((letter, index) => (
              <Button
                key={letter.id}
                size="lg"
                variant="outline"
               
                render={<Link href={`/letters/${letter.id}`}>Letter {index + 2}</Link>}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

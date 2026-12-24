"use client";

import { useState } from "react";
import { toast } from "sonner";

import { PageKeepsakes } from "@/components/mood-diary/page-keepsakes";
import { MOOD_META } from "@/components/mood-diary/mood.constants";
import { WaxSeal } from "@/components/mood-diary/wax-seal";
import { Paper } from "@/components/notebook/paper";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { DiaryEntryDto } from "@/features/diary/types/diary-entry.types";
import { MAX_REPLY_LENGTH } from "@/features/diary/types/page-return.types";
import { useReplyToPage } from "@/features/diary/hooks/use-page-returns";
import { getErrorMessage } from "@/lib/api/http-error";
import { formatDate, parseDateKey } from "@/lib/date";

interface ReadStepProps {
  page: DiaryEntryDto;
  doneLabel: string;
  onDone: () => void;
}

export function ReadStep({ page, doneLabel, onDone }: ReadStepProps) {
  const [reply, setReply] = useState(page.reply ?? "");
  const replyToPage = useReplyToPage();

  const finish = () => {
    if (reply.trim() === (page.reply ?? "")) return onDone();
    replyToPage.mutate(
      { date: page.date, reply },
      {
        onSuccess: onDone,
        onError: (error) => toast.error(getErrorMessage(error, "Couldn't keep your reply. Please try again.")),
      },
    );
  };

  return (
    <div className="flex flex-col gap-10">
      <Paper className="px-6 py-8 motion-safe:animate-rise sm:p-13">
        <article>
          <header className="mb-5 flex items-center justify-between gap-4">
            <h1 tabIndex={-1} data-step-focus className="text-sm text-muted-foreground outline-none">
              {formatDate(parseDateKey(page.date), "fullDate")}
            </h1>
            <span className="sr-only">Sealed {MOOD_META[page.mood].label}</span>
            <WaxSeal mood={page.mood} className="w-11" />
          </header>
          <p className="font-serif text-lg leading-8 whitespace-pre-line text-foreground sm:text-xl sm:leading-9">
            {page.note ?? "No words that day, only the seal you chose."}
          </p>
          <PageKeepsakes entry={page} />
        </article>

        <div className="mt-8 flex flex-col gap-3 border-t border-border pt-6">
          <label htmlFor="reply" className="font-semibold text-foreground">
            Write back to who you were
          </label>
          <Textarea
            id="reply"
            value={reply}
            maxLength={MAX_REPLY_LENGTH}
            disabled={replyToPage.isPending}
            placeholder="It turned out…"
            onChange={(event) => setReply(event.target.value)}
            className="min-h-24 resize-none rounded-[2px] border-0 bg-transparent px-0 py-0 font-serif text-lg leading-8 shadow-none focus-visible:shadow-[0_2px_0_var(--primary)] focus-visible:ring-0 md:text-xl md:leading-9 dark:bg-transparent"
          />
        </div>
      </Paper>

      <Button type="button" size="xl" className="self-start px-6" disabled={replyToPage.isPending} onClick={finish}>
        {replyToPage.isPending ? "Keeping it…" : doneLabel}
      </Button>
    </div>
  );
}

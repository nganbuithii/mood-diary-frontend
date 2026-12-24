"use client";

import { useState } from "react";
import { toast } from "sonner";

import { PageSheet } from "@/components/today/page-sheet";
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
      <PageSheet
        page={page}
        date={
          <h1 tabIndex={-1} data-step-focus className="outline-none">
            {formatDate(parseDateKey(page.date), "fullDate")}
          </h1>
        }
      >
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
      </PageSheet>

      <Button type="button" size="xl" className="self-start px-6" disabled={replyToPage.isPending} onClick={finish}>
        {replyToPage.isPending ? "Keeping it…" : doneLabel}
      </Button>
    </div>
  );
}

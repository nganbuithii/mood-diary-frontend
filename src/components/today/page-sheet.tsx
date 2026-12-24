import type { ReactNode } from "react";

import { MOOD_META } from "@/components/mood-diary/mood.constants";
import { PageKeepsakes } from "@/components/mood-diary/page-keepsakes";
import { WaxSeal, type WaxSealState } from "@/components/mood-diary/wax-seal";
import { Paper } from "@/components/notebook/paper";
import type { DiaryEntryDto } from "@/features/diary/types/diary-entry.types";
import { formatDate, parseDateKey } from "@/lib/date";

interface PageSheetProps {
  page: DiaryEntryDto;
  date?: ReactNode;
  seal?: WaxSealState;
  children?: ReactNode;
}

export function PageSheet({ page, date, seal, children }: PageSheetProps) {
  return (
    <Paper className="px-6 py-8 motion-safe:animate-rise sm:p-13">
      <article>
        <header className="mb-5 flex items-center justify-between gap-4 text-sm text-muted-foreground">
          {date ?? <p>{formatDate(parseDateKey(page.date), "fullDate")}</p>}
          <span className="sr-only">Mood: {MOOD_META[page.mood].label}</span>
          <WaxSeal mood={page.mood} state={seal} className="w-14" />
        </header>
        <p className="font-serif text-lg leading-8 whitespace-pre-line text-foreground sm:text-xl sm:leading-9">
          {page.note ?? "No words that day, only the seal you chose."}
        </p>
        <PageKeepsakes entry={page} />
      </article>
      {children}
    </Paper>
  );
}

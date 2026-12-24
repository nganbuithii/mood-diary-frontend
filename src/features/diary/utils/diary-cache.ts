import type { QueryClient } from "@tanstack/react-query";

import type { DiaryEntryDto } from "@/features/diary/types/diary-entry.types";
import { diaryKeys } from "@/features/diary/constants/diary-query-keys";

export function monthOfDateKey(date: string) {
  return date.slice(0, 7);
}

export function cacheDiaryEntry(queryClient: QueryClient, saved: DiaryEntryDto) {
  queryClient.setQueryData<DiaryEntryDto[]>(diaryKeys.month(monthOfDateKey(saved.date)), (entries) =>
    entries && [...entries.filter((entry) => entry.date !== saved.date), saved],
  );
}

export function invalidateDiaryEntryQueries(queryClient: QueryClient, date: string) {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: diaryKeys.month(monthOfDateKey(date)), exact: true }),
    queryClient.invalidateQueries({ queryKey: diaryKeys.feeds() }),
    queryClient.invalidateQueries({ queryKey: diaryKeys.allStats() }),
    queryClient.invalidateQueries({ queryKey: diaryKeys.waiting() }),
  ]);
}

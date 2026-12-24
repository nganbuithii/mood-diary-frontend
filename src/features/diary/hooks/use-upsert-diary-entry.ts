import { useMutation, useQueryClient } from "@tanstack/react-query";
import { upsertDiaryEntry } from "@/features/diary/api/diary.api";
import { cacheDiaryEntry, invalidateDiaryEntryQueries } from "@/features/diary/utils/diary-cache";

export function useUpsertDiaryEntry() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: upsertDiaryEntry,
    onSuccess: (savedEntry) => {
      cacheDiaryEntry(queryClient, savedEntry);
      invalidateDiaryEntryQueries(queryClient, savedEntry.date);
    },
  });
}

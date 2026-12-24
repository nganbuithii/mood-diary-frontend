import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getWaitingPages, openReturnedPage, replyToPage, schedulePageReturn } from "@/features/diary/api/diary.api";
import { diaryKeys } from "@/features/diary/constants/diary-query-keys";
import type { WaitingPagesDto } from "@/features/diary/types/page-return.types";
import { cacheDiaryEntry } from "@/features/diary/utils/diary-cache";

export function useWaitingPages(date: string) {
  return useQuery({
    queryKey: diaryKeys.waitingOn(date),
    queryFn: () => getWaitingPages(date),
    retry: 1,
  });
}

export function useSchedulePageReturn() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: schedulePageReturn,
    onSuccess: (entry) => {
      cacheDiaryEntry(queryClient, entry);
      queryClient.invalidateQueries({ queryKey: diaryKeys.waiting() });
    },
  });
}

export function useOpenReturnedPage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: openReturnedPage,
    onSuccess: (entry) => {
      cacheDiaryEntry(queryClient, entry);
      queryClient.setQueriesData<WaitingPagesDto>({ queryKey: diaryKeys.waiting() }, (waiting) =>
        waiting && {
          due: waiting.due.filter((page) => page.date !== entry.date),
          hardDay: waiting.hardDay?.date === entry.date ? null : waiting.hardDay,
        },
      );
    },
  });
}

export function useReplyToPage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: replyToPage,
    onSuccess: (entry) => {
      cacheDiaryEntry(queryClient, entry);
      queryClient.invalidateQueries({ queryKey: diaryKeys.feeds() });
    },
  });
}

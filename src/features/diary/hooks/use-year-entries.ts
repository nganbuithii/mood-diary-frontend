import { useQueries } from "@tanstack/react-query";
import { getDiaryEntries } from "@/features/diary/api/diary.api";
import { diaryKeys } from "@/features/diary/constants/diary-query-keys";
import { useToday } from "@/lib/hooks/use-today";

// No yearly endpoint, so the year is stitched from the month queries the Diary page already caches.
export function useYearEntries(year: number) {
  const today = useToday();
  const monthCount = year === today.getFullYear() ? today.getMonth() + 1 : year < today.getFullYear() ? 12 : 0;
  const months = Array.from({ length: monthCount }, (_, index) => `${year}-${String(index + 1).padStart(2, "0")}`);

  return useQueries({
    queries: months.map((month) => ({
      queryKey: diaryKeys.month(month),
      queryFn: () => getDiaryEntries(month),
    })),
    combine: (results) => ({
      entries: results.flatMap((result) => result.data ?? []),
      isPending: results.some((result) => result.isPending),
      isError: results.some((result) => result.isError),
      refetch: () => results.forEach((result) => result.isError && result.refetch()),
    }),
  });
}

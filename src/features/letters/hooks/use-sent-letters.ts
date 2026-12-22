import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { cancelSentLetter, listSentLetters, sendLetter } from "@/features/letters/api/letters.api";
import { letterKeys } from "@/features/letters/constants/letter-query-keys";
import { MINUTE_MS } from "@/lib/constants/time";

export function useSentLetters() {
  return useQuery({
    queryKey: letterKeys.sent(),
    queryFn: listSentLetters,
    // "Delivered" comes with time, and "opened" when the recipient reads it.
    refetchInterval: 5 * MINUTE_MS,
  });
}

export function useSendLetter() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: sendLetter,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: letterKeys.sent() }),
  });
}

export function useCancelSentLetter() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: cancelSentLetter,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: letterKeys.sent() }),
  });
}

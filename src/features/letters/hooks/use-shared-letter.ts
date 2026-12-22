import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getSharedLetter, openSharedLetter, stopLetters } from "@/features/letters/api/letters.api";
import { letterKeys } from "@/features/letters/constants/letter-query-keys";

export function useSharedLetter(token: string) {
  return useQuery({
    queryKey: letterKeys.shared(token),
    queryFn: () => getSharedLetter(token),
    retry: false,
  });
}

export function useOpenedSharedLetter(token: string, { enabled }: { enabled: boolean }) {
  return useQuery({
    queryKey: letterKeys.sharedOpened(token),
    queryFn: () => openSharedLetter(token),
    enabled,
    staleTime: Infinity,
    gcTime: Infinity,
  });
}

export function useOpenSharedLetter(token: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => openSharedLetter(token),
    onSuccess: (letter) => {
      queryClient.setQueryData(letterKeys.sharedOpened(token), letter);
      queryClient.invalidateQueries({ queryKey: letterKeys.shared(token), exact: true });
    },
  });
}

export function useStopLetters(token: string) {
  return useMutation({ mutationFn: () => stopLetters(token) });
}

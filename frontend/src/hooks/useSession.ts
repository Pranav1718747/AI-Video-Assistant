import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getSession, updateActionItem } from "@/lib/api";

export function useSession(sessionId: string, enabled = true) {
  return useQuery({
    queryKey: ["session", sessionId],
    queryFn: () => getSession(sessionId),
    enabled: Boolean(sessionId) && enabled,
  });
}

export function useToggleActionItem(sessionId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ itemId, completed }: { itemId: number; completed: boolean }) =>
      updateActionItem(sessionId, itemId, completed),
    onSuccess: (updated) => {
      qc.setQueryData(["session", sessionId], updated);
    },
  });
}

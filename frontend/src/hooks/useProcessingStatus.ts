"use client";

import { useQuery } from "@tanstack/react-query";
import { getSessionStatus } from "@/lib/api";

export function useProcessingStatus(sessionId: string, shouldPoll: boolean) {
  return useQuery({
    queryKey: ["session-status", sessionId],
    queryFn: () => getSessionStatus(sessionId),
    enabled: Boolean(sessionId) && shouldPoll,
    refetchInterval: (query) => {
      const status = query.state.data?.status;
      if (status === "ready" || status === "failed") return false;
      return 1500;
    },
  });
}

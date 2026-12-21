"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { deleteSession, getSessions } from "@/lib/api";

export function useSessions(search?: string) {
  return useQuery({
    queryKey: ["sessions", search || ""],
    queryFn: () => getSessions(1, search),
    staleTime: 10_000,
  });
}

export function useDeleteSession() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (sessionId: string) => deleteSession(sessionId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["sessions"] });
    },
  });
}

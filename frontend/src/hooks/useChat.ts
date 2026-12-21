"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { sendChatMessage } from "@/lib/api";
import { ChatMessage } from "@/types";

export function useChat(sessionId: string, initialMessages: ChatMessage[] = []) {
  const qc = useQueryClient();
  const [optimisticMessages, setOptimisticMessages] = useState<ChatMessage[]>([]);

  const mutation = useMutation({
    mutationFn: (question: string) => sendChatMessage(sessionId, question),
    onMutate: (question: string) => {
      const tempUser: ChatMessage = {
        id: `temp-${Date.now()}`,
        role: "user",
        content: question,
        created_at: new Date().toISOString(),
      };
      setOptimisticMessages((prev) => [...prev, tempUser]);
    },
    onSuccess: () => {
      setOptimisticMessages([]);
      qc.invalidateQueries({ queryKey: ["session", sessionId] });
    },
    onError: () => {
      setOptimisticMessages([]);
    },
  });

  const messages = [...initialMessages, ...optimisticMessages];

  return {
    messages,
    sendQuestion: mutation.mutateAsync,
    isSending: mutation.isPending,
    error: mutation.error as Error | null,
  };
}

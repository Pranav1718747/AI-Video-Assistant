"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2, Send, Sparkles } from "lucide-react";
import { useChat } from "@/hooks/useChat";
import { ChatMessage as ChatMessageType } from "@/types";
import { ChatMessage } from "./ChatMessage";
import { SuggestedPrompts } from "./SuggestedPrompts";

interface ChatPanelProps {
  sessionId: string;
  initialMessages: ChatMessageType[];
  externalQuestion?: string | null;
  onExternalQuestionConsumed?: () => void;
}

export function ChatPanel({
  sessionId,
  initialMessages,
  externalQuestion,
  onExternalQuestionConsumed,
}: ChatPanelProps) {
  const { messages, sendQuestion, isSending, error } = useChat(sessionId, initialMessages);
  const [input, setInput] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, isSending]);

  useEffect(() => {
    if (externalQuestion && !isSending) {
      const q = externalQuestion;
      onExternalQuestionConsumed?.();
      sendQuestion(q).catch(() => {});
    }
  }, [externalQuestion, isSending, onExternalQuestionConsumed, sendQuestion]);

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isSending) return;
    setInput("");
    try {
      await sendQuestion(trimmed);
    } catch {
      setInput(trimmed);
    }
  };

  return (
    <div className="flex h-full flex-col bg-sidebar/60 border-l border-borderSubtle">
      <div className="flex items-center gap-2 border-b border-borderSubtle px-4 py-3.5">
        <Sparkles className="h-4 w-4 text-accent" />
        <h2 className="text-sm font-medium text-white">Ask anything about this video</h2>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="py-8 space-y-4">
            <p className="text-xs text-zinc-400">
              Ask follow-up questions grounded in the transcript. Try one of these:
            </p>
            <SuggestedPrompts
              onSelect={(q) => {
                if (!isSending) sendQuestion(q).catch(() => {});
              }}
            />
          </div>
        ) : (
          messages.map((msg) => <ChatMessage key={msg.id} message={msg} />)
        )}

        {isSending && (
          <div className="flex items-center gap-2 text-xs text-zinc-400">
            <Loader2 className="h-3.5 w-3.5 animate-spin text-accent" />
            <span>Searching transcript &amp; thinking...</span>
          </div>
        )}

        {error && (
          <div className="rounded-lg bg-rose-500/10 border border-rose-500/30 px-3 py-2 text-xs text-rose-300">
            {error.message}
          </div>
        )}

        <div ref={endRef} />
      </div>

      <form onSubmit={handleSubmit} className="border-t border-borderSubtle p-3">
        <div className="flex items-end gap-2 rounded-xl bg-surface border border-borderSubtle p-2 focus-within:border-accent/60 transition">
          <textarea
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSubmit();
              }
            }}
            placeholder="Ask a question... (Enter to send)"
            className="flex-1 resize-none bg-transparent px-2 py-1 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none max-h-32"
          />
          <button
            type="submit"
            disabled={!input.trim() || isSending}
            aria-label="Send message"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent hover:bg-accent/90 disabled:opacity-40 text-white transition"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
      </form>
    </div>
  );
}

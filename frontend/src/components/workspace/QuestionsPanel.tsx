"use client";

import { HelpCircle, MessageSquarePlus } from "lucide-react";
import { OpenQuestion } from "@/types";

interface QuestionsPanelProps {
  questions: OpenQuestion[];
  onAskInChat: (question: string) => void;
}

export function QuestionsPanel({ questions, onAskInChat }: QuestionsPanelProps) {
  if (!questions.length) {
    return (
      <div className="rounded-xl border border-borderSubtle bg-surface/50 p-6 text-center text-sm text-zinc-500">
        No open questions were extracted from this recording.
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      {questions.map((q) => (
        <div
          key={q.id}
          className="flex items-start justify-between gap-3 rounded-xl border border-borderSubtle bg-surface p-3.5"
        >
          <div className="flex items-start gap-3">
            <HelpCircle className="h-4 w-4 shrink-0 mt-0.5 text-accentCyan" />
            <p className="text-sm text-zinc-200 leading-relaxed">{q.text}</p>
          </div>
          <button
            type="button"
            onClick={() => onAskInChat(q.text)}
            title="Ask AI about this question"
            className="shrink-0 inline-flex items-center gap-1 rounded-lg border border-borderSubtle bg-surfaceElevated px-2.5 py-1 text-xs text-zinc-300 hover:text-white hover:border-accent/60 transition"
          >
            <MessageSquarePlus className="h-3.5 w-3.5 text-accent" />
            <span>Ask AI</span>
          </button>
        </div>
      ))}
    </div>
  );
}

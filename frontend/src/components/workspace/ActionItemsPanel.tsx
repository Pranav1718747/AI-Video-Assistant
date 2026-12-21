"use client";

import { CheckSquare, Square } from "lucide-react";
import { useToggleActionItem } from "@/hooks/useSession";
import { cn } from "@/lib/utils";
import { ActionItem } from "@/types";

interface ActionItemsPanelProps {
  sessionId: string;
  items: ActionItem[];
}

export function ActionItemsPanel({ sessionId, items }: ActionItemsPanelProps) {
  const toggleMutation = useToggleActionItem(sessionId);

  const handleToggle = (id: number, currentCompleted: boolean) => {
    toggleMutation.mutate({ itemId: id, completed: !currentCompleted });
  };

  if (!items.length) {
    return (
      <div className="rounded-xl border border-borderSubtle bg-surface/50 p-6 text-center text-sm text-zinc-500">
        No action items were extracted from this recording.
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          onClick={() => handleToggle(item.id, item.completed)}
          className={cn(
            "w-full flex items-start gap-3 rounded-xl border p-3.5 text-left transition",
            item.completed
              ? "border-borderSubtle/60 bg-surface/40 opacity-65"
              : "border-borderSubtle bg-surface hover:border-zinc-600"
          )}
        >
          {item.completed ? (
            <CheckSquare className="h-4 w-4 shrink-0 mt-0.5 text-emerald-400" />
          ) : (
            <Square className="h-4 w-4 shrink-0 mt-0.5 text-zinc-400" />
          )}
          <span
            className={cn(
              "text-sm leading-relaxed",
              item.completed ? "line-through text-zinc-400" : "text-zinc-200"
            )}
          >
            {item.text}
          </span>
        </button>
      ))}
    </div>
  );
}

"use client";

const PROMPTS = [
  "What are the main takeaways?",
  "What were the biggest blockers?",
  "Summarize the action items.",
  "What decisions were made?",
  "What questions remain unresolved?",
];

export function SuggestedPrompts({ onSelect }: { onSelect: (prompt: string) => void }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {PROMPTS.map((p) => (
        <button
          key={p}
          type="button"
          onClick={() => onSelect(p)}
          className="rounded-full border border-borderSubtle bg-surface hover:bg-surfaceElevated hover:border-accent/50 px-3 py-1 text-xs text-zinc-300 transition"
        >
          {p}
        </button>
      ))}
    </div>
  );
}

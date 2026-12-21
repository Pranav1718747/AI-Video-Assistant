"use client";

import { useMemo, useState } from "react";
import { Check, Copy, Search, X } from "lucide-react";

export function TranscriptPanel({ transcript }: { transcript: string }) {
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(transcript || "");
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const highlighted = useMemo(() => {
    if (!query.trim() || !transcript) return null;
    const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(`(${escaped})`, "gi");
    return transcript.split(regex);
  }, [transcript, query]);

  if (!transcript) {
    return <p className="text-sm text-zinc-500">No transcript available.</p>;
  }

  return (
    <div className="space-y-4">
      <div className="sticky top-0 z-10 flex items-center gap-2 bg-background/95 backdrop-blur py-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search transcript..."
            className="w-full rounded-lg bg-surface border border-borderSubtle pl-9 pr-8 py-2 text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-accent"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute right-2.5 top-2.5 text-zinc-400 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-lg border border-borderSubtle bg-surface px-3 py-2 text-xs text-zinc-300 hover:text-white"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
          <span>{copied ? "Copied" : "Copy"}</span>
        </button>
      </div>

      <div className="rounded-xl border border-borderSubtle bg-surface p-4 text-sm leading-7 text-zinc-200 whitespace-pre-wrap break-words">
        {highlighted
          ? highlighted.map((part, idx) =>
              part.toLowerCase() === query.toLowerCase() ? (
                <mark key={idx} className="rounded bg-accent/30 px-0.5 text-white">
                  {part}
                </mark>
              ) : (
                <span key={idx}>{part}</span>
              )
            )
          : transcript}
      </div>
    </div>
  );
}

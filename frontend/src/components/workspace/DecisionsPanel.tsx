"use client";

import { useState } from "react";
import { Check, Copy, GitCommitHorizontal } from "lucide-react";
import { KeyDecision } from "@/types";

export function DecisionsPanel({ decisions }: { decisions: KeyDecision[] }) {
  const [copied, setCopied] = useState(false);

  const handleCopyAll = async () => {
    await navigator.clipboard.writeText(decisions.map((d, i) => `${i + 1}. ${d.text}`).join("\n"));
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  if (!decisions.length) {
    return (
      <div className="rounded-xl border border-borderSubtle bg-surface/50 p-6 text-center text-sm text-zinc-500">
        No key decisions were extracted from this recording.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleCopyAll}
          className="inline-flex items-center gap-1.5 rounded-lg border border-borderSubtle bg-surface px-2.5 py-1 text-xs text-zinc-300 hover:text-white"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
          <span>{copied ? "Copied" : "Copy all"}</span>
        </button>
      </div>
      {decisions.map((decision) => (
        <div
          key={decision.id}
          className="flex items-start gap-3 rounded-xl border border-borderSubtle bg-surface p-3.5"
        >
          <GitCommitHorizontal className="h-4 w-4 shrink-0 mt-0.5 text-accent" />
          <p className="text-sm text-zinc-200 leading-relaxed">{decision.text}</p>
        </div>
      ))}
    </div>
  );
}

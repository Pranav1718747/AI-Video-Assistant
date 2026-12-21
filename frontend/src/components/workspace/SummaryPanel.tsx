"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";
import { Check, Copy } from "lucide-react";

export function SummaryPanel({ summary }: { summary: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(summary || "");
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  if (!summary) {
    return <p className="text-sm text-zinc-500">No summary available for this session.</p>;
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-lg border border-borderSubtle bg-surface px-2.5 py-1 text-xs text-zinc-300 hover:text-white"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
          <span>{copied ? "Copied" : "Copy summary"}</span>
        </button>
      </div>
      <div className="prose prose-invert prose-sm max-w-none leading-relaxed text-zinc-200">
        <ReactMarkdown>{summary}</ReactMarkdown>
      </div>
    </div>
  );
}

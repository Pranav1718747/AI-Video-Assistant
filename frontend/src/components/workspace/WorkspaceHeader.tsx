"use client";

import { useState } from "react";
import { Check, Copy, Download, FileAudio, FileText, Youtube } from "lucide-react";
import { exportAsMarkdown, exportAsPDF, exportAsText } from "@/lib/export";
import { VideoSession } from "@/types";

interface WorkspaceHeaderProps {
  session: VideoSession;
}

export function WorkspaceHeader({ session }: WorkspaceHeaderProps) {
  const [exportOpen, setExportOpen] = useState(false);
  const [includeTranscript, setIncludeTranscript] = useState(true);
  const [copied, setCopied] = useState(false);

  const handleCopyAll = async () => {
    await navigator.clipboard.writeText(
      `# ${session.title}\n\n${session.summary}\n\nTranscript:\n${session.transcript}`
    );
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-borderSubtle bg-surface/60 px-6 py-4">
      <div className="min-w-0">
        <div className="flex items-center gap-2 text-xs text-zinc-400 mb-1">
          {session.source_type === "youtube" ? (
            <Youtube className="h-3.5 w-3.5 text-rose-400" />
          ) : (
            <FileAudio className="h-3.5 w-3.5 text-accentCyan" />
          )}
          <span className="capitalize">{session.source_type}</span>
          <span>•</span>
          <span className="capitalize">{session.language}</span>
          <span>•</span>
          <span>{new Date(session.created_at).toLocaleDateString()}</span>
        </div>
        <h1 className="truncate text-lg sm:text-xl font-semibold text-white">
          {session.title || "Untitled Session"}
        </h1>
      </div>

      <div className="flex items-center gap-2 no-print">
        <button
          type="button"
          onClick={handleCopyAll}
          className="inline-flex items-center gap-1.5 rounded-lg border border-borderSubtle bg-surfaceElevated px-3 py-1.5 text-xs font-medium text-zinc-200 hover:text-white transition"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
          <span>{copied ? "Copied" : "Copy"}</span>
        </button>

        <div className="relative">
          <button
            type="button"
            onClick={() => setExportOpen((o) => !o)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-accent hover:bg-accent/90 px-3 py-1.5 text-xs font-medium text-white transition"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export</span>
          </button>

          {exportOpen && (
            <div className="absolute right-0 mt-2 w-56 rounded-xl border border-borderSubtle bg-surfaceElevated p-2 shadow-xl z-30 space-y-1">
              <label className="flex items-center gap-2 px-2.5 py-1.5 text-xs text-zinc-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeTranscript}
                  onChange={(e) => setIncludeTranscript(e.target.checked)}
                  className="rounded border-zinc-600 accent-accent"
                />
                <span>Include full transcript</span>
              </label>
              <div className="border-t border-borderSubtle my-1" />
              <button
                type="button"
                onClick={() => {
                  exportAsMarkdown(session, includeTranscript);
                  setExportOpen(false);
                }}
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-zinc-200 hover:bg-surface"
              >
                <FileText className="h-3.5 w-3.5 text-accent" />
                <span>Markdown (.md)</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  exportAsText(session, includeTranscript);
                  setExportOpen(false);
                }}
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-zinc-200 hover:bg-surface"
              >
                <FileText className="h-3.5 w-3.5 text-zinc-400" />
                <span>Plain Text (.txt)</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setExportOpen(false);
                  exportAsPDF();
                }}
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-zinc-200 hover:bg-surface"
              >
                <FileText className="h-3.5 w-3.5 text-rose-400" />
                <span>Print / Save as PDF</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

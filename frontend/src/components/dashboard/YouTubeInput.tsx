"use client";

import { AlertCircle, CheckCircle2, X, Youtube } from "lucide-react";
import { extractYouTubeId, getYouTubeThumbnail, isValidYouTubeUrl } from "@/lib/youtube";

interface YouTubeInputProps {
  value: string;
  onChange: (val: string) => void;
}

export function YouTubeInput({ value, onChange }: YouTubeInputProps) {
  const trimmed = value.trim();
  const videoId = trimmed ? extractYouTubeId(trimmed) : null;
  const valid = trimmed ? isValidYouTubeUrl(trimmed) : false;
  const showError = trimmed.length > 0 && !valid;

  return (
    <div className="space-y-3">
      <div className="relative">
        <Youtube className="absolute left-3.5 top-3.5 h-5 w-5 text-rose-400" />
        <input
          type="url"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="https://www.youtube.com/watch?v=..."
          aria-label="YouTube URL"
          className="w-full rounded-xl bg-background border border-borderSubtle pl-11 pr-10 py-3 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-accent transition"
        />
        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            aria-label="Clear YouTube URL"
            className="absolute right-3 top-3 p-1 rounded-md text-zinc-400 hover:text-white hover:bg-surfaceElevated"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {showError && (
        <div className="flex items-center gap-2 text-xs text-rose-400">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          <span>Please enter a valid YouTube video URL (youtube.com or youtu.be).</span>
        </div>
      )}

      {valid && videoId && (
        <div className="flex items-center gap-3 rounded-xl bg-background/70 border border-borderSubtle p-2.5">
          <div className="relative h-16 w-28 shrink-0 overflow-hidden rounded-lg bg-zinc-900">
            <img
              src={getYouTubeThumbnail(videoId)}
              alt="YouTube video thumbnail"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-400">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Valid YouTube Video</span>
            </div>
            <p className="mt-1 truncate text-xs text-zinc-400">Video ID: {videoId}</p>
          </div>
        </div>
      )}
    </div>
  );
}

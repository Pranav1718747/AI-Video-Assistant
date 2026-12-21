"use client";

import { useRef, useState } from "react";
import { AlertCircle, FileAudio, UploadCloud, X } from "lucide-react";
import { cn } from "@/lib/utils";

const ACCEPTED_EXTENSIONS = [".mp3", ".wav", ".m4a", ".ogg", ".flac", ".mp4", ".mov", ".webm", ".mkv"];
const MAX_SIZE_MB = 500;

interface UploadZoneProps {
  file: File | null;
  onFileSelect: (file: File | null) => void;
}

export function UploadZone({ file, onFileSelect }: UploadZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const validateAndSet = (selected: File | null) => {
    setError(null);
    if (!selected) {
      onFileSelect(null);
      return;
    }
    const ext = "." + (selected.name.split(".").pop()?.toLowerCase() || "");
    if (!ACCEPTED_EXTENSIONS.includes(ext)) {
      setError(`Unsupported format "${ext}". Supported: ${ACCEPTED_EXTENSIONS.join(", ")}`);
      return;
    }
    if (selected.size > MAX_SIZE_MB * 1024 * 1024) {
      setError(`File exceeds ${MAX_SIZE_MB}MB limit.`);
      return;
    }
    onFileSelect(selected);
  };

  return (
    <div className="space-y-2.5">
      {!file ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            validateAndSet(e.dataTransfer.files?.[0] || null);
          }}
          onClick={() => inputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") inputRef.current?.click();
          }}
          className={cn(
            "flex flex-col items-center justify-center rounded-xl border border-dashed px-6 py-8 text-center cursor-pointer transition",
            dragging
              ? "border-accent bg-accent/10"
              : "border-borderSubtle bg-background/50 hover:border-zinc-500 hover:bg-background"
          )}
        >
          <UploadCloud className="h-8 w-8 text-zinc-400 mb-2.5" />
          <p className="text-sm font-medium text-zinc-200">
            Drag & drop audio or video, or <span className="text-accent">browse</span>
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            MP3, WAV, M4A, MP4, MOV, WEBM, MKV up to {MAX_SIZE_MB}MB
          </p>
        </div>
      ) : (
        <div className="flex items-center justify-between gap-3 rounded-xl bg-background/80 border border-borderSubtle p-3.5">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accentCyan/10 border border-accentCyan/25 text-accentCyan">
              <FileAudio className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-zinc-100">{file.name}</p>
              <p className="text-xs text-zinc-500">
                {(file.size / (1024 * 1024)).toFixed(2)} MB
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => validateAndSet(null)}
            aria-label="Remove selected file"
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-surfaceElevated"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_EXTENSIONS.join(",")}
        className="hidden"
        onChange={(e) => validateAndSet(e.target.files?.[0] || null)}
      />

      {error && (
        <div className="flex items-center gap-2 text-xs text-rose-400">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}

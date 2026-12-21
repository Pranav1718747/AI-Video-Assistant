"use client";

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Loader2, Sparkles, Upload, Youtube } from "lucide-react";
import { createUploadSession, createYouTubeSession } from "@/lib/api";
import { isValidYouTubeUrl } from "@/lib/youtube";
import { cn } from "@/lib/utils";
import { LanguageChoice, SourceType } from "@/types";
import { YouTubeInput } from "./YouTubeInput";
import { UploadZone } from "./UploadZone";
import { LanguageSelector } from "./LanguageSelector";

export function HeroSection() {
  const navigate = useNavigate();
  const [sourceType, setSourceType] = useState<SourceType>("youtube");
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [language, setLanguage] = useState<LanguageChoice>("english");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canSubmit =
    !submitting &&
    (sourceType === "youtube" ? isValidYouTubeUrl(youtubeUrl) : Boolean(file));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    setError(null);
    setSubmitting(true);
    try {
      const res =
        sourceType === "youtube"
          ? await createYouTubeSession(youtubeUrl.trim(), language)
          : await createUploadSession(file!, language);
      navigate(`/sessions/${res.session_id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to start processing.");
      setSubmitting(false);
    }
  };

  return (
    <section className="mx-auto w-full max-w-3xl pt-10 pb-8 px-4">
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-xs font-medium text-accent mb-4">
          <Sparkles className="h-3.5 w-3.5" />
          <span>AI Video & Meeting Intelligence</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-white">
          Turn any video into knowledge.
        </h1>
        <p className="mt-2.5 text-sm sm:text-base text-zinc-400 max-w-xl mx-auto">
          Transcribe, summarize, extract decisions, and chat with your videos using AI.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl bg-surface border border-borderSubtle p-5 sm:p-6 shadow-xl space-y-5"
      >
        <div className="inline-flex rounded-xl bg-background p-1 border border-borderSubtle">
          <button
            type="button"
            onClick={() => {
              setSourceType("youtube");
              setError(null);
            }}
            className={cn(
              "flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-medium transition",
              sourceType === "youtube"
                ? "bg-surfaceElevated text-white shadow-sm"
                : "text-zinc-400 hover:text-zinc-200"
            )}
          >
            <Youtube className="h-4 w-4 text-rose-400" />
            <span>YouTube URL</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setSourceType("upload");
              setError(null);
            }}
            className={cn(
              "flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-medium transition",
              sourceType === "upload"
                ? "bg-surfaceElevated text-white shadow-sm"
                : "text-zinc-400 hover:text-zinc-200"
            )}
          >
            <Upload className="h-4 w-4 text-accentCyan" />
            <span>Upload File</span>
          </button>
        </div>

        {sourceType === "youtube" ? (
          <YouTubeInput value={youtubeUrl} onChange={setYoutubeUrl} />
        ) : (
          <UploadZone file={file} onFileSelect={setFile} />
        )}

        <div>
          <label className="block text-xs font-medium text-zinc-400 mb-2">
            Transcription Language
          </label>
          <LanguageSelector value={language} onChange={setLanguage} />
        </div>

        {error && (
          <div className="rounded-lg bg-rose-500/10 border border-rose-500/30 px-3.5 py-2.5 text-xs text-rose-300">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={!canSubmit}
          className="w-full flex items-center justify-center gap-2 rounded-xl bg-accent hover:bg-accent/90 disabled:opacity-40 disabled:cursor-not-allowed text-white font-medium text-sm py-3 px-4 transition"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Starting pipeline...</span>
            </>
          ) : (
            <>
              <span>Generate Insights</span>
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>
    </section>
  );
}

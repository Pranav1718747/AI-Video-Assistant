"use client";

import { Link } from "react-router-dom";
import { AlertTriangle, ArrowLeft } from "lucide-react";
import { SessionStatus, VideoSession } from "@/types";
import { PipelineStepper } from "./PipelineStepper";

interface ProcessingViewProps {
  session: VideoSession;
  liveStatus?: SessionStatus;
}

export function ProcessingView({ session, liveStatus }: ProcessingViewProps) {
  const status = liveStatus?.status ?? session.status;
  const currentStep = liveStatus?.current_step ?? session.current_step;
  const progress = liveStatus?.progress ?? session.progress;
  const errorMessage = liveStatus?.error_message ?? session.error_message;

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-12">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-white">
            {session.title || "Processing your video"}
          </h1>
          <p className="mt-1 text-xs text-zinc-400 capitalize">
            {session.source_type} • {session.language}
          </p>
        </div>
        <div className="text-right">
          <span className="text-lg font-semibold text-accent">{progress}%</span>
          <p className="text-[11px] text-zinc-500 capitalize">{status}</p>
        </div>
      </div>

      <div className="h-1.5 w-full rounded-full bg-surface overflow-hidden mb-6 border border-borderSubtle">
        <div
          className="h-full bg-accent transition-all duration-500"
          style={{ width: `${Math.max(4, progress)}%` }}
        />
      </div>

      <PipelineStepper currentStep={currentStep} status={status} />

      {status === "failed" && (
        <div className="mt-6 rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 space-y-3">
          <div className="flex items-start gap-2.5 text-sm text-rose-300">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
            <div>
              <p className="font-medium">Processing failed</p>
              <p className="text-xs text-rose-300/80 mt-1">
                {errorMessage || "An unexpected error occurred while processing this media."}
              </p>
            </div>
          </div>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-lg bg-surfaceElevated border border-borderSubtle px-3 py-1.5 text-xs font-medium text-zinc-200 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Start a new session</span>
          </Link>
        </div>
      )}
    </div>
  );
}

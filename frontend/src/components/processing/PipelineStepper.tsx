"use client";

import { motion } from "framer-motion";
import { AlertCircle, Check, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { ProcessingStage, SessionStatusType } from "@/types";

const STAGES: { key: ProcessingStage; number: string; title: string; description: string }[] = [
  {
    key: "audio_extraction",
    number: "01",
    title: "Audio Extraction",
    description: "Preparing audio for transcription.",
  },
  {
    key: "transcription",
    number: "02",
    title: "Transcription",
    description: "Converting speech into searchable text.",
  },
  {
    key: "ai_insights",
    number: "03",
    title: "AI Insights",
    description: "Generating summaries, action items, and key decisions.",
  },
  {
    key: "vector_indexing",
    number: "04",
    title: "Vector Indexing",
    description: "Building your searchable knowledge base.",
  },
];

interface PipelineStepperProps {
  currentStep: ProcessingStage;
  status: SessionStatusType;
}

export function PipelineStepper({ currentStep, status }: PipelineStepperProps) {
  const currentIndex =
    currentStep === "completed"
      ? STAGES.length
      : Math.max(
          0,
          STAGES.findIndex((s) => s.key === currentStep)
        );

  return (
    <div className="space-y-3">
      {STAGES.map((stage, idx) => {
        const isCompleted = status === "ready" || idx < currentIndex;
        const isFailed = status === "failed" && idx === currentIndex;
        const isActive = status !== "failed" && status !== "ready" && idx === currentIndex;

        return (
          <motion.div
            key={stage.key}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            className={cn(
              "flex items-start gap-4 rounded-xl border p-4 transition",
              isActive && "border-accent/60 bg-accent/10",
              isCompleted && "border-emerald-500/30 bg-emerald-500/5",
              isFailed && "border-rose-500/40 bg-rose-500/10",
              !isActive && !isCompleted && !isFailed && "border-borderSubtle bg-surface/50 opacity-55"
            )}
          >
            <div
              className={cn(
                "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-semibold",
                isCompleted && "bg-emerald-500/20 text-emerald-400",
                isActive && "bg-accent/20 text-accent",
                isFailed && "bg-rose-500/20 text-rose-400",
                !isActive && !isCompleted && !isFailed && "bg-background text-zinc-500"
              )}
            >
              {isCompleted ? (
                <Check className="h-4 w-4" />
              ) : isActive ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : isFailed ? (
                <AlertCircle className="h-4 w-4" />
              ) : (
                stage.number
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-medium text-zinc-100">{stage.title}</h3>
                <span className="text-[11px] uppercase tracking-wider text-zinc-500">
                  {isCompleted ? "Done" : isActive ? "In Progress" : isFailed ? "Failed" : "Pending"}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-zinc-400">{stage.description}</p>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}

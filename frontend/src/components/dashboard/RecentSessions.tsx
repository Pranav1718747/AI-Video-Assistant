"use client";

import { Link } from "react-router-dom";
import { CheckCircle2, Clock, FileAudio, Loader2, XCircle, Youtube } from "lucide-react";
import { useSessions } from "@/hooks/useSessions";
import { formatRelativeDate } from "@/lib/utils";

export function RecentSessions() {
  const { data, isLoading, isError } = useSessions();
  const items = data?.items ?? [];

  return (
    <section className="mx-auto w-full max-w-4xl px-4 pb-12">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-medium text-zinc-300">Recent Sessions</h2>
        {data && <span className="text-xs text-zinc-500">{data.total} total</span>}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-20 rounded-xl bg-surface border border-borderSubtle animate-pulse" />
          ))}
        </div>
      ) : isError ? (
        <div className="rounded-xl bg-surface border border-borderSubtle p-4 text-xs text-zinc-400">
          Unable to load recent sessions. Ensure the FastAPI backend is running.
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-xl bg-surface border border-borderSubtle p-6 text-center text-xs text-zinc-500">
          Your processed videos and meetings will appear here.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {items.slice(0, 6).map((item) => (
            <Link
              key={item.id}
              to={`/sessions/${item.id}`}
              className="group flex items-start justify-between gap-3 rounded-xl bg-surface hover:bg-surfaceElevated border border-borderSubtle p-3.5 transition"
            >
              <div className="flex items-start gap-3 min-w-0">
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-background border border-borderSubtle">
                  {item.source_type === "youtube" ? (
                    <Youtube className="h-4 w-4 text-rose-400" />
                  ) : (
                    <FileAudio className="h-4 w-4 text-accentCyan" />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-zinc-100 group-hover:text-white">
                    {item.title || "Untitled Session"}
                  </p>
                  <div className="mt-1 flex items-center gap-2 text-xs text-zinc-500">
                    <span className="capitalize">{item.language}</span>
                    <span>•</span>
                    <span>{formatRelativeDate(item.created_at)}</span>
                  </div>
                </div>
              </div>

              <div className="shrink-0 mt-1">
                {item.status === "ready" && (
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                )}
                {item.status === "processing" && (
                  <Loader2 className="h-4 w-4 animate-spin text-accent" />
                )}
                {item.status === "pending" && <Clock className="h-4 w-4 text-zinc-400" />}
                {item.status === "failed" && <XCircle className="h-4 w-4 text-rose-400" />}
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}

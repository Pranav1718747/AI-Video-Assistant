import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { MainLayout } from "@/components/layout/MainLayout";
import { ProcessingView } from "@/components/processing/ProcessingView";
import { WorkspaceHeader } from "@/components/workspace/WorkspaceHeader";
import { WorkspaceTabs } from "@/components/workspace/WorkspaceTabs";
import { ChatPanel } from "@/components/chat/ChatPanel";
import { useSession } from "@/hooks/useSession";
import { useProcessingStatus } from "@/hooks/useProcessingStatus";

export function Workspace() {
  const { id: sessionId = "" } = useParams<{ id: string }>();
  const qc = useQueryClient();
  const [queuedQuestion, setQueuedQuestion] = useState<string | null>(null);

  const { data: session, isLoading, isError, error } = useSession(sessionId);
  const isProcessing =
    session?.status === "pending" || session?.status === "processing";

  const { data: liveStatus } = useProcessingStatus(sessionId, Boolean(isProcessing));

  useEffect(() => {
    if (liveStatus?.status === "ready" || liveStatus?.status === "failed") {
      qc.invalidateQueries({ queryKey: ["session", sessionId] });
      qc.invalidateQueries({ queryKey: ["sessions"] });
    }
  }, [liveStatus?.status, qc, sessionId]);

  return (
    <MainLayout>
      {isLoading ? (
        <div className="flex flex-1 items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-accent" />
        </div>
      ) : isError || !session ? (
        <div className="flex flex-1 items-center justify-center p-6">
          <div className="rounded-xl border border-borderSubtle bg-surface p-6 text-center max-w-md">
            <p className="text-sm font-medium text-white">Session not found</p>
            <p className="mt-1 text-xs text-zinc-400">
              {error instanceof Error ? error.message : "Unable to load this session."}
            </p>
          </div>
        </div>
      ) : session.status !== "ready" ? (
        <div className="flex-1 overflow-y-auto">
          <ProcessingView session={session} liveStatus={liveStatus} />
        </div>
      ) : (
        <div className="flex flex-col h-screen overflow-hidden">
          <WorkspaceHeader session={session} />
          <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-7 min-h-0 overflow-hidden">
              <WorkspaceTabs
                session={session}
                onAskInChat={(q) => setQueuedQuestion(q)}
              />
            </div>
            <div className="lg:col-span-5 min-h-[380px] lg:min-h-0 overflow-hidden">
              <ChatPanel
                sessionId={session.id}
                initialMessages={session.chat_history}
                externalQuestion={queuedQuestion}
                onExternalQuestionConsumed={() => setQueuedQuestion(null)}
              />
            </div>
          </div>
        </div>
      )}
    </MainLayout>
  );
}

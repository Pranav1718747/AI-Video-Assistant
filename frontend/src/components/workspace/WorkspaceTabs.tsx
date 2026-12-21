"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { VideoSession } from "@/types";
import { SummaryPanel } from "./SummaryPanel";
import { ActionItemsPanel } from "./ActionItemsPanel";
import { DecisionsPanel } from "./DecisionsPanel";
import { QuestionsPanel } from "./QuestionsPanel";
import { TranscriptPanel } from "./TranscriptPanel";

type TabId = "summary" | "actions" | "decisions" | "questions" | "transcript";

interface WorkspaceTabsProps {
  session: VideoSession;
  onAskInChat: (question: string) => void;
}

export function WorkspaceTabs({ session, onAskInChat }: WorkspaceTabsProps) {
  const [activeTab, setActiveTab] = useState<TabId>("summary");

  const tabs: { id: TabId; label: string; count?: number }[] = [
    { id: "summary", label: "Summary" },
    { id: "actions", label: "Action Items", count: session.action_items.length },
    { id: "decisions", label: "Key Decisions", count: session.key_decisions.length },
    { id: "questions", label: "Open Questions", count: session.open_questions.length },
    { id: "transcript", label: "Transcript" },
  ];

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-1 overflow-x-auto border-b border-borderSubtle px-6 pt-3">
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "relative whitespace-nowrap px-3.5 py-2.5 text-xs font-medium transition border-b-2 -mb-px",
                active
                  ? "border-accent text-white"
                  : "border-transparent text-zinc-400 hover:text-zinc-200"
              )}
            >
              <span>{tab.label}</span>
              {typeof tab.count === "number" && (
                <span className="ml-1.5 rounded-full bg-surfaceElevated px-1.5 py-0.5 text-[10px] text-zinc-400">
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        {activeTab === "summary" && <SummaryPanel summary={session.summary} />}
        {activeTab === "actions" && (
          <ActionItemsPanel sessionId={session.id} items={session.action_items} />
        )}
        {activeTab === "decisions" && <DecisionsPanel decisions={session.key_decisions} />}
        {activeTab === "questions" && (
          <QuestionsPanel questions={session.open_questions} onAskInChat={onAskInChat} />
        )}
        {activeTab === "transcript" && <TranscriptPanel transcript={session.transcript} />}
      </div>
    </div>
  );
}

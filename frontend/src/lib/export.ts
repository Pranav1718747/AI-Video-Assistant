import { VideoSession } from "@/types";

function downloadBlob(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function safeFilename(title: string): string {
  return (title || "video-session")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function exportAsMarkdown(session: VideoSession, includeTranscript = true) {
  const lines: string[] = [
    `# ${session.title || "AI Video Session"}`,
    "",
    `- **Source**: ${session.source_url || session.source_type}`,
    `- **Language**: ${session.language}`,
    `- **Created**: ${new Date(session.created_at).toLocaleString()}`,
    "",
    "## Summary",
    session.summary || "_No summary generated._",
    "",
    "## Action Items",
    ...(session.action_items.length
      ? session.action_items.map((i) => `- [${i.completed ? "x" : " "}] ${i.text}`)
      : ["_No action items found._"]),
    "",
    "## Key Decisions",
    ...(session.key_decisions.length
      ? session.key_decisions.map((d, idx) => `${idx + 1}. ${d.text}`)
      : ["_No key decisions found._"]),
    "",
    "## Open Questions",
    ...(session.open_questions.length
      ? session.open_questions.map((q, idx) => `${idx + 1}. ${q.text}`)
      : ["_No open questions found._"]),
  ];

  if (includeTranscript) {
    lines.push("", "## Full Transcript", "", session.transcript || "_No transcript._");
  }

  downloadBlob(lines.join("\n"), `${safeFilename(session.title)}.md`, "text/markdown;charset=utf-8");
}

export function exportAsText(session: VideoSession, includeTranscript = true) {
  const lines: string[] = [
    (session.title || "AI Video Session").toUpperCase(),
    "=".repeat(50),
    `Source: ${session.source_url || session.source_type}`,
    `Language: ${session.language}`,
    `Created: ${new Date(session.created_at).toLocaleString()}`,
    "",
    "SUMMARY",
    "-------",
    session.summary || "No summary generated.",
    "",
    "ACTION ITEMS",
    "------------",
    ...(session.action_items.length
      ? session.action_items.map((i) => `[${i.completed ? "DONE" : "TODO"}] ${i.text}`)
      : ["No action items found."]),
    "",
    "KEY DECISIONS",
    "-------------",
    ...(session.key_decisions.length
      ? session.key_decisions.map((d, idx) => `${idx + 1}. ${d.text}`)
      : ["No key decisions found."]),
    "",
    "OPEN QUESTIONS",
    "--------------",
    ...(session.open_questions.length
      ? session.open_questions.map((q, idx) => `${idx + 1}. ${q.text}`)
      : ["No open questions found."]),
  ];

  if (includeTranscript) {
    lines.push("", "FULL TRANSCRIPT", "---------------", session.transcript || "No transcript.");
  }

  downloadBlob(lines.join("\n"), `${safeFilename(session.title)}.txt`, "text/plain;charset=utf-8");
}

export function exportAsPDF() {
  window.print();
}

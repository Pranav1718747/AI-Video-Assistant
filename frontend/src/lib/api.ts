import {
  ActionItem,
  ChatMessage,
  ChatResponse,
  CreateSessionResponse,
  LanguageChoice,
  SessionListItem,
  SessionStatus,
  VideoSession,
} from "@/types";

const API_BASE =
  import.meta.env.VITE_API_URL?.replace(/\/$/, "") || "http://127.0.0.1:8000/api";

export interface PaginatedSessions {
  items: SessionListItem[];
  total: number;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, init);
  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const err = await res.json();
      message = err.detail || err.message || message;
    } catch {
      // ignore
    }
    throw new Error(message);
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

export async function createYouTubeSession(
  sourceUrl: string,
  language: LanguageChoice
): Promise<CreateSessionResponse> {
  return request<CreateSessionResponse>("/sessions/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ source_type: "youtube", source_url: sourceUrl, language }),
  });
}

export async function createUploadSession(
  file: File,
  language: LanguageChoice
): Promise<CreateSessionResponse> {
  const form = new FormData();
  form.append("source_type", "upload");
  form.append("language", language);
  form.append("file", file);
  return request<CreateSessionResponse>("/sessions/", {
    method: "POST",
    body: form,
  });
}

export async function getSessions(
  page = 1,
  search?: string
): Promise<PaginatedSessions> {
  const params = new URLSearchParams({ page: String(page) });
  if (search?.trim()) params.set("search", search.trim());
  const data = await request<{ results: SessionListItem[]; count: number }>(
    `/sessions/?${params.toString()}`
  );
  return { items: data.results, total: data.count };
}

export async function getSession(sessionId: string): Promise<VideoSession> {
  return request<VideoSession>(`/sessions/${sessionId}/`);
}

export async function getSessionStatus(sessionId: string): Promise<SessionStatus> {
  return request<SessionStatus>(`/sessions/${sessionId}/status/`);
}

export async function updateActionItem(
  sessionId: string,
  itemId: number,
  completed: boolean
): Promise<VideoSession> {
  return request<VideoSession>(`/sessions/${sessionId}/action-items/`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ item_id: itemId, completed }),
  });
}

export async function deleteSession(sessionId: string): Promise<void> {
  return request<void>(`/sessions/${sessionId}/`, { method: "DELETE" });
}

export async function sendChatMessage(
  sessionId: string,
  question: string
): Promise<ChatResponse> {
  return request<ChatResponse>(`/sessions/${sessionId}/chat/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question }),
  });
}

export async function getChatHistory(sessionId: string): Promise<ChatMessage[]> {
  return request<ChatMessage[]>(`/sessions/${sessionId}/chat/`);
}

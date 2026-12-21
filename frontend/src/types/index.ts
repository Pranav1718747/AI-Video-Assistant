export type SourceType = "youtube" | "upload";
export type LanguageChoice = "english" | "hinglish";
export type SessionStatusType = "pending" | "processing" | "ready" | "failed";
export type ProcessingStage =
  | "audio_extraction"
  | "transcription"
  | "ai_insights"
  | "vector_indexing"
  | "completed";

export interface ActionItem {
  id: number;
  text: string;
  completed: boolean;
}

export interface KeyDecision {
  id: number;
  text: string;
}

export interface OpenQuestion {
  id: number;
  text: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  created_at: string;
}

export interface SessionListItem {
  id: string;
  title: string;
  source_type: SourceType;
  status: SessionStatusType;
  language: LanguageChoice;
  created_at: string;
}

export interface PaginatedSessionResponse {
  items: SessionListItem[];
  total: number;
  page: number;
  page_size: number;
}

export interface SessionStatus {
  session_id: string;
  status: SessionStatusType;
  current_step: ProcessingStage;
  current_step_label: string;
  progress: number;
  error_message: string | null;
}

export interface VideoSession {
  id: string;
  title: string;
  source_type: SourceType;
  source_url: string | null;
  language: LanguageChoice;
  status: SessionStatusType;
  current_step: ProcessingStage;
  progress: number;
  summary: string;
  transcript: string;
  action_items: ActionItem[];
  key_decisions: KeyDecision[];
  open_questions: OpenQuestion[];
  chat_history: ChatMessage[];
  error_message: string | null;
  created_at: string;
  completed_at: string | null;
}

export interface CreateSessionResponse {
  session_id: string;
  status: SessionStatusType;
  message: string;
}

export interface ChatResponse {
  question: string;
  answer: string;
  created_at: string;
}

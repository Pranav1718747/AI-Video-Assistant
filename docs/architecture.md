# Architecture

## System Overview
AI-Video-Assistant separates the **AI/Media Core** (`core/`, `utils/`, `main.py`) from the **Django REST Backend** (`backend/`) and **React + Vite Frontend** (`frontend/`).

```mermaid
flowchart LR
    UI["React + Vite Frontend"] --> API["Django REST API"]
    API --> DB["SQLite / Django ORM"]
    API --> BG["ThreadPoolExecutor"]
    BG --> Core["AI Core (Whisper / Sarvam / OpenRouter)"]
    Core --> Chroma["Persistent ChromaDB"]
    API --> Chroma
```

## Component Responsibilities
- **Media Ingestion (`utils/audio_processor.py`)**: Downloads YouTube audio via `yt-dlp` (with optional `YTDLP_COOKIEFILE` / `YTDLP_COOKIES_FROM_BROWSER`) or converts uploaded media via `pydub` + `ffmpeg`, then splits into 10-minute WAV chunks.
- **Transcription (`core/transcriber.py`)**: Routes `english` to local OpenAI Whisper and `hinglish` to Sarvam AI (`saaras:v2`).
- **Insights (`core/summarize.py`, `core/extractor.py`)**: Uses LangChain + OpenRouter (`openrouter/free`) to generate a title, summary, action items, key decisions, and open questions.
- **RAG (`core/vector_store.py`, `core/rag_engine.py`)**: Embeds transcript chunks with `all-MiniLM-L6-v2` into per-session persistent ChromaDB directories (`backend/storage/chroma/session_<uuid>/`).

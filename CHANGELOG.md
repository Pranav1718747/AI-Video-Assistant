# Changelog

## [1.0.0] - 2026-12-21
### Added
- Django REST Framework backend (`backend/`) with `VideoSession` and `ChatMessage` models, SQLite persistence, and `ThreadPoolExecutor` background processing.
- Per-session persistent ChromaDB vector storage (`backend/storage/chroma/session_<uuid>/`) for isolated RAG Q&A.
- React + Vite + TypeScript frontend (`frontend/`) with collapsible history sidebar, YouTube URL & drag-and-drop upload, 4-stage live progress stepper, 5-tab workspace, interactive action items, Markdown/TXT/Print-PDF export, and persistent RAG chat.
- OpenRouter (`openrouter/free`) integration in `core/summarize.py`, `core/extractor.py`, and `core/rag_engine.py`.
- GitHub Actions CI workflow (`.github/workflows/ci.yml`) and project documentation (`docs/`).

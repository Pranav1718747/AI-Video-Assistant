# AI Video & Meeting Assistant

Turn YouTube videos and local audio/video recordings into structured, searchable knowledge with **Django REST Framework**, **SQLite**, **Persistent ChromaDB**, and a **React + Vite** SaaS interface.

## Architecture

```mermaid
flowchart LR
    UI["React + Vite Frontend"] --> API["Django REST API"]
    API --> DB["SQLite / Django ORM"]
    API --> BG["Background ThreadPool"]
    BG --> Core["AI Core (Whisper / Sarvam / Mistral)"]
    Core --> Chroma["Persistent ChromaDB"]
    API --> Chroma
```

## Tech Stack

- **AI Core**: `yt-dlp`, `pydub` + `ffmpeg`, OpenAI Whisper (English), Sarvam AI Saaras v2 (Hinglish), Mistral AI + LangChain, HuggingFace `all-MiniLM-L6-v2`, ChromaDB
- **Backend**: Django, Django REST Framework, `django-cors-headers`, SQLite, `ThreadPoolExecutor` background processing
- **Frontend**: React 19, Vite, TypeScript, React Router, Tailwind CSS, TanStack Query, Framer Motion, Lucide React, React Markdown

## Prerequisites

- Python 3.12+
- Node.js 18+
- **FFmpeg** installed on your system (`brew install ffmpeg` on macOS)

## Local Development

### 1. Backend Setup

```bash
cd backend
cp .env.example .env
# Add your MISTRAL_API_KEY and SARVAM_API_KEY in backend/.env (or root .env)

../.venv/bin/python manage.py makemigrations
../.venv/bin/python manage.py migrate
../.venv/bin/python manage.py runserver
```

Backend runs at `http://127.0.0.1:8000/`.

### 2. Frontend Setup

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Frontend runs at `http://localhost:5173/`.

## API Endpoints (`/api/`)

- `POST /api/sessions/` — Create a YouTube or file-upload session (`201 Created`)
- `GET /api/sessions/` — List sessions (paginated, searchable)
- `GET /api/sessions/<uuid>/status/` — Live processing stage & progress
- `GET /api/sessions/<uuid>/` — Full session details, insights, transcript, and chat history
- `PATCH /api/sessions/<uuid>/action-items/` — Persist action item completion state
- `DELETE /api/sessions/<uuid>/` — Delete session, uploaded media, and ChromaDB store
- `POST /api/sessions/<uuid>/chat/` — Ask a RAG question
- `GET /api/sessions/<uuid>/chat/` — Get chat history

## Running Tests

```bash
.venv/bin/python backend/manage.py test assistant
```

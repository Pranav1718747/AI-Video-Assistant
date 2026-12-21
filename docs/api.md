# API Reference

Base URL: `http://127.0.0.1:8000/api`

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/sessions/` | Create a YouTube (`application/json`) or file-upload (`multipart/form-data`) session |
| `GET` | `/sessions/` | List sessions (supports `?page=` and `?search=`) |
| `GET` | `/sessions/<uuid>/` | Get full session details, insights, transcript, and chat history |
| `GET` | `/sessions/<uuid>/status/` | Get live processing stage (`audio_extraction`, `transcription`, `ai_insights`, `vector_indexing`, `completed`) and progress (`0-100`) |
| `PATCH` | `/sessions/<uuid>/action-items/` | Toggle action item completion (`{"item_id": 1, "completed": true}`) |
| `DELETE` | `/sessions/<uuid>/` | Delete session, uploaded media, and ChromaDB directory |
| `GET` | `/sessions/<uuid>/chat/` | Get chronological chat history |
| `POST` | `/sessions/<uuid>/chat/` | Ask a RAG question (`{"question": "..."}`); returns `409` if session is not `ready` |

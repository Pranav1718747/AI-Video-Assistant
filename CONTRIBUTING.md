# Contributing to AI-Video-Assistant

Thank you for your interest in contributing!

## Development Setup
1. Clone the repository and create a Python 3.12+ virtual environment (`.venv`).
2. Install AI core and backend dependencies: `pip install -r requirements.txt -r backend/requirements.txt`.
3. Install frontend dependencies: `cd frontend && npm install`.
4. Copy `.env.example` to `.env` and `backend/.env.example` to `backend/.env`.

## Coding Standards
- **Backend**: Follow PEP 8, keep Django views thin, and place AI/pipeline logic in `core/` or `backend/assistant/services.py`.
- **Frontend**: Use TypeScript strict mode (`tsc -b`), keep API calls centralized in `frontend/src/lib/api.ts`, and organize components by feature.
- **Security**: Never commit `.env`, API keys, or media files.

## Testing
Before opening a pull request, ensure both suites pass:
```bash
.venv/bin/python backend/manage.py test assistant
cd frontend && npm run build
```

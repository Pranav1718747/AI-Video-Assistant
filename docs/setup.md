# Setup Guide

## Prerequisites
- Python 3.12+
- Node.js 18+
- **FFmpeg** (`brew install ffmpeg` on macOS, `sudo apt install ffmpeg` on Ubuntu)

## 1. Backend
```bash
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt -r backend/requirements.txt

cp .env.example .env
cp backend/.env.example backend/.env
# Set OPENROUTER_API_KEY (and SARVAM_API_KEY if using Hinglish) in .env

python backend/manage.py migrate
python backend/manage.py runserver
```

## 2. Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
Open `http://localhost:5173`.

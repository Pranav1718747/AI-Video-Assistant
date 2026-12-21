import re
import shutil
from pathlib import Path
from django.conf import settings

from core.rag_engine import ask_question, load_rag_chain
from core.vector_store import build_vector_store
from main import run_pipeline


def _parse_numbered_list(
    raw_text: str,
    empty_markers: tuple[str, ...],
    with_completed: bool = False,
) -> list[dict]:
    if not raw_text:
        return []
    cleaned = raw_text.strip()
    lower = cleaned.lower()
    if any(marker in lower for marker in empty_markers):
        return []

    lines = [line.strip() for line in cleaned.splitlines() if line.strip()]
    items = []
    current = None
    for line in lines:
        match = re.match(r"^(?:\d+[\.\)]|[-*])\s+(.*)$", line)
        if match:
            if current:
                item = {"id": len(items) + 1, "text": current.strip()}
                if with_completed:
                    item["completed"] = False
                items.append(item)
            current = match.group(1).strip()
        elif current:
            current += " " + line
        else:
            current = line
    if current:
        item = {"id": len(items) + 1, "text": current.strip()}
        if with_completed:
            item["completed"] = False
        items.append(item)
    return items


def get_session_chroma_dir(session_id: str) -> Path:
    return Path(settings.CHROMA_ROOT) / f"session_{session_id}"


def get_session_collection_name(session_id: str) -> str:
    return f"session_{str(session_id).replace('-', '_')}"


def execute_session_pipeline(session, progress_callback=None) -> dict:
    if session.source_type == session.SourceType.YOUTUBE:
        source = session.source_url
    else:
        source = str(Path(settings.MEDIA_ROOT) / session.uploaded_file.name)

    chroma_dir = get_session_chroma_dir(str(session.id))
    chroma_dir.mkdir(parents=True, exist_ok=True)
    collection_name = get_session_collection_name(str(session.id))

    raw_result = run_pipeline(
        source=source,
        language=session.language,
        progress_callback=progress_callback,
        persist_directory=str(chroma_dir),
        collection_name=collection_name,
    )

    return {
        "title": (raw_result.get("title") or "").strip().strip('"') or "Untitled Session",
        "transcript": raw_result.get("transcript", ""),
        "summary": raw_result.get("summary", ""),
        "action_items": _parse_numbered_list(
            raw_result.get("action_items", ""),
            ("no action items found",),
            with_completed=True,
        ),
        "key_decisions": _parse_numbered_list(
            raw_result.get("key_decisions", ""),
            ("no key decisions found",),
        ),
        "open_questions": _parse_numbered_list(
            raw_result.get("open_questions", ""),
            ("no open questions found",),
        ),
        "chroma_collection_name": collection_name,
    }


def build_session_vector_store(session_id: str, transcript: str):
    chroma_dir = get_session_chroma_dir(session_id)
    chroma_dir.mkdir(parents=True, exist_ok=True)
    collection_name = get_session_collection_name(session_id)
    return build_vector_store(
        transcript=transcript,
        persist_directory=str(chroma_dir),
        collection_name=collection_name,
    )


def load_session_vector_store(session_id: str):
    chroma_dir = get_session_chroma_dir(session_id)
    if not chroma_dir.exists():
        raise FileNotFoundError(f"ChromaDB directory not found for session {session_id}")
    collection_name = get_session_collection_name(session_id)
    return load_rag_chain(
        persist_directory=str(chroma_dir),
        collection_name=collection_name,
    )


def ask_session_question(session_id: str, question: str) -> str:
    rag_chain = load_session_vector_store(session_id)
    return ask_question(rag_chain, question)


def delete_session_vector_store(session_id: str):
    chroma_dir = get_session_chroma_dir(session_id)
    if chroma_dir.exists() and chroma_dir.is_dir():
        shutil.rmtree(chroma_dir, ignore_errors=True)

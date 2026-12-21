import logging
from concurrent.futures import ThreadPoolExecutor
from django.db import close_old_connections
from django.utils import timezone
from assistant.models import VideoSession
from assistant.services import execute_session_pipeline

logger = logging.getLogger(__name__)

_executor = ThreadPoolExecutor(max_workers=2)


def enqueue_video_session(session_id: str):
    _executor.submit(process_video_session, str(session_id))


def process_video_session(session_id: str):
    close_old_connections()
    try:
        updated = VideoSession.objects.filter(
            id=session_id,
            status=VideoSession.Status.PENDING,
        ).update(
            status=VideoSession.Status.PROCESSING,
            current_step=VideoSession.Stage.AUDIO_EXTRACTION,
            progress=5,
            error_message="",
            updated_at=timezone.now(),
        )
        if not updated:
            return

        session = VideoSession.objects.get(id=session_id)

        def _progress_callback(stage: str, progress: int, message: str = ""):
            VideoSession.objects.filter(id=session_id).update(
                status=VideoSession.Status.PROCESSING,
                current_step=stage,
                progress=max(0, min(100, int(progress))),
                updated_at=timezone.now(),
            )

        result = execute_session_pipeline(session, progress_callback=_progress_callback)

        VideoSession.objects.filter(id=session_id).update(
            title=result["title"],
            transcript=result["transcript"],
            summary=result["summary"],
            action_items=result["action_items"],
            key_decisions=result["key_decisions"],
            open_questions=result["open_questions"],
            chroma_collection_name=result["chroma_collection_name"],
            status=VideoSession.Status.READY,
            current_step=VideoSession.Stage.COMPLETED,
            progress=100,
            completed_at=timezone.now(),
            updated_at=timezone.now(),
        )
        logger.info("VideoSession %s completed successfully.", session_id)

    except Exception as exc:
        logger.exception("Error processing VideoSession %s", session_id)
        VideoSession.objects.filter(id=session_id).update(
            status=VideoSession.Status.FAILED,
            error_message=str(exc) or "Processing failed. Please try again.",
            updated_at=timezone.now(),
        )
    finally:
        close_old_connections()

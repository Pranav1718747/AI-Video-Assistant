from unittest.mock import patch
from django.core.files.uploadedfile import SimpleUploadedFile
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase
from assistant.models import ChatMessage, VideoSession
from assistant.tasks import process_video_session


class AssistantBackendTests(APITestCase):
    @patch("assistant.views.enqueue_video_session")
    def test_create_youtube_session(self, mock_enqueue):
        with self.captureOnCommitCallbacks(execute=True):
            res = self.client.post(
                reverse("session-list-create"),
                {
                    "source_type": "youtube",
                    "source_url": "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
                    "language": "english",
                },
                format="json",
            )
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(res.data["status"], "pending")
        mock_enqueue.assert_called_once_with(res.data["session_id"])

    @patch("assistant.views.enqueue_video_session")
    def test_create_upload_session(self, mock_enqueue):
        audio = SimpleUploadedFile("meeting.mp3", b"fake-mp3-bytes", content_type="audio/mpeg")
        with self.captureOnCommitCallbacks(execute=True):
            res = self.client.post(
                reverse("session-list-create"),
                {"source_type": "upload", "file": audio, "language": "hinglish"},
                format="multipart",
            )
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        mock_enqueue.assert_called_once()

    def test_reject_invalid_youtube_url_and_file(self):
        res_url = self.client.post(
            reverse("session-list-create"),
            {
                "source_type": "youtube",
                "source_url": "https://example.com/video.mp4",
                "language": "english",
            },
            format="json",
        )
        self.assertEqual(res_url.status_code, status.HTTP_400_BAD_REQUEST)

        bad_file = SimpleUploadedFile("bad.exe", b"mz", content_type="application/octet-stream")
        res_file = self.client.post(
            reverse("session-list-create"),
            {"source_type": "upload", "file": bad_file, "language": "english"},
            format="multipart",
        )
        self.assertEqual(res_file.status_code, status.HTTP_400_BAD_REQUEST)

    @patch("assistant.tasks.execute_session_pipeline")
    def test_background_pipeline_and_action_item_toggle(self, mock_exec):
        session = VideoSession.objects.create(
            source_type="youtube",
            source_url="https://www.youtube.com/watch?v=dQw4w9WgXcQ",
            language="english",
        )
        mock_exec.return_value = {
            "title": "Sprint Sync",
            "transcript": "We will ship on Friday.",
            "summary": "- Shipping Friday.",
            "action_items": [{"id": 1, "text": "Deploy app", "completed": False}],
            "key_decisions": [{"id": 1, "text": "Use Django"}],
            "open_questions": [{"id": 1, "text": "Who is on call?"}],
            "chroma_collection_name": f"session_{str(session.id).replace('-', '_')}",
        }

        process_video_session(str(session.id))
        session.refresh_from_db()
        self.assertEqual(session.status, "ready")
        self.assertEqual(session.progress, 100)

        patch_res = self.client.patch(
            reverse("session-action-items", args=[session.id]),
            {"item_id": 1, "completed": True},
            format="json",
        )
        self.assertEqual(patch_res.status_code, status.HTTP_200_OK)
        self.assertTrue(patch_res.data["action_items"][0]["completed"])

    @patch("assistant.views.ask_session_question")
    def test_chat_and_delete_session(self, mock_ask):
        session = VideoSession.objects.create(
            source_type="youtube",
            source_url="https://www.youtube.com/watch?v=1",
            language="english",
            status="ready",
        )
        mock_ask.return_value = "Shipping is on Friday."
        chat_res = self.client.post(
            reverse("session-chat", args=[session.id]),
            {"question": "When do we ship?"},
            format="json",
        )
        self.assertEqual(chat_res.status_code, status.HTTP_200_OK)
        self.assertEqual(ChatMessage.objects.filter(session=session).count(), 2)

        del_res = self.client.delete(reverse("session-detail", args=[session.id]))
        self.assertEqual(del_res.status_code, status.HTTP_204_NO_CONTENT)
        self.assertFalse(VideoSession.objects.filter(id=session.id).exists())

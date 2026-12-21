import logging
from pathlib import Path
from django.conf import settings
from django.db import transaction
from django.shortcuts import get_object_or_404
from rest_framework import generics, status
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.response import Response
from rest_framework.views import APIView

from assistant.models import ChatMessage, VideoSession
from assistant.serializers import (
    ActionItemUpdateSerializer,
    ChatMessageSerializer,
    ChatRequestSerializer,
    SessionCreateSerializer,
    SessionDetailSerializer,
    SessionListSerializer,
    SessionStatusSerializer,
)
from assistant.services import ask_session_question, delete_session_vector_store
from assistant.tasks import enqueue_video_session

logger = logging.getLogger(__name__)


class SessionListCreateView(generics.ListCreateAPIView):
    queryset = VideoSession.objects.all()
    serializer_class = SessionListSerializer
    parser_classes = [JSONParser, MultiPartParser, FormParser]

    def get_queryset(self):
        qs = super().get_queryset()
        search = self.request.query_params.get("search")
        if search:
            qs = qs.filter(title__icontains=search.strip())
        return qs

    def create(self, request, *args, **kwargs):
        serializer = SessionCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        with transaction.atomic():
            session = VideoSession.objects.create(
                source_type=data["source_type"],
                source_url=data.get("source_url") or None,
                uploaded_file=data.get("file"),
                language=data["language"],
                status=VideoSession.Status.PENDING,
                current_step=VideoSession.Stage.AUDIO_EXTRACTION,
                progress=0,
            )
            transaction.on_commit(lambda: enqueue_video_session(str(session.id)))

        return Response(
            {
                "session_id": str(session.id),
                "status": session.status,
                "message": "Processing started.",
            },
            status=status.HTTP_201_CREATED,
        )


class SessionDetailView(APIView):
    def get(self, request, session_id):
        session = get_object_or_404(VideoSession, id=session_id)
        return Response(SessionDetailSerializer(session).data)

    def delete(self, request, session_id):
        session = get_object_or_404(VideoSession, id=session_id)
        if session.uploaded_file:
            file_path = Path(settings.MEDIA_ROOT) / session.uploaded_file.name
            if file_path.exists() and file_path.is_file():
                file_path.unlink(missing_ok=True)
        delete_session_vector_store(str(session.id))
        session.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class SessionStatusView(APIView):
    def get(self, request, session_id):
        session = get_object_or_404(VideoSession, id=session_id)
        return Response(SessionStatusSerializer(session).data)


class SessionActionItemsView(APIView):
    def patch(self, request, session_id):
        session = get_object_or_404(VideoSession, id=session_id)
        serializer = ActionItemUpdateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        item_id = serializer.validated_data["item_id"]
        completed = serializer.validated_data["completed"]

        updated = False
        items = list(session.action_items or [])
        for item in items:
            if item.get("id") == item_id:
                item["completed"] = completed
                updated = True
                break

        if not updated:
            return Response(
                {"detail": f"Action item {item_id} not found."},
                status=status.HTTP_404_NOT_FOUND,
            )

        session.action_items = items
        session.save(update_fields=["action_items", "updated_at"])
        return Response(SessionDetailSerializer(session).data)


class SessionChatView(APIView):
    def get(self, request, session_id):
        session = get_object_or_404(VideoSession, id=session_id)
        messages = session.chat_messages.all()
        return Response(ChatMessageSerializer(messages, many=True).data)

    def post(self, request, session_id):
        session = get_object_or_404(VideoSession, id=session_id)

        if session.status != VideoSession.Status.READY:
            return Response(
                {"detail": "Session is not ready for chat yet."},
                status=status.HTTP_409_CONFLICT,
            )

        serializer = ChatRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        question = serializer.validated_data["question"]

        try:
            answer = ask_session_question(str(session.id), question)
        except Exception:
            logger.exception("Failed to answer question for session %s", session_id)
            return Response(
                {"detail": "Failed to retrieve answer from the session knowledge base."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )

        ChatMessage.objects.create(session=session, role=ChatMessage.Role.USER, content=question)
        ChatMessage.objects.create(session=session, role=ChatMessage.Role.ASSISTANT, content=answer)

        return Response({"question": question, "answer": answer}, status=status.HTTP_200_OK)

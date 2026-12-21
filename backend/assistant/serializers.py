import os
from urllib.parse import urlparse
from django.conf import settings
from rest_framework import serializers
from assistant.models import ChatMessage, VideoSession

YOUTUBE_DOMAINS = {"youtube.com", "www.youtube.com", "m.youtube.com", "youtu.be"}


class SessionCreateSerializer(serializers.Serializer):
    source_type = serializers.ChoiceField(choices=VideoSession.SourceType.choices)
    source_url = serializers.URLField(required=False, allow_blank=True)
    file = serializers.FileField(required=False, allow_null=True)
    language = serializers.ChoiceField(choices=VideoSession.Language.choices)

    def validate_source_url(self, value: str) -> str:
        if not value:
            return value
        parsed = urlparse(value)
        if parsed.scheme not in ("http", "https") or parsed.netloc.lower() not in YOUTUBE_DOMAINS:
            raise serializers.ValidationError("Please provide a valid YouTube URL.")
        return value

    def validate_file(self, value):
        if not value:
            return value
        if value.size == 0:
            raise serializers.ValidationError("Uploaded file is empty.")
        ext = os.path.splitext(value.name)[1].lower()
        if ext not in settings.ALLOWED_MEDIA_EXTENSIONS:
            raise serializers.ValidationError(
                f"Unsupported file format '{ext}'. Allowed: {', '.join(sorted(settings.ALLOWED_MEDIA_EXTENSIONS))}"
            )
        if value.size > settings.MAX_UPLOAD_SIZE_BYTES:
            raise serializers.ValidationError(
                f"File size exceeds the {settings.MAX_UPLOAD_SIZE_MB}MB limit."
            )
        return value

    def validate(self, attrs):
        source_type = attrs.get("source_type")
        source_url = (attrs.get("source_url") or "").strip()
        uploaded_file = attrs.get("file")

        if source_type == VideoSession.SourceType.YOUTUBE:
            if not source_url:
                raise serializers.ValidationError({"source_url": "YouTube URL is required."})
            if uploaded_file:
                raise serializers.ValidationError("Provide either source_url or file, not both.")
        elif source_type == VideoSession.SourceType.UPLOAD:
            if not uploaded_file:
                raise serializers.ValidationError({"file": "Media file is required."})
            if source_url:
                raise serializers.ValidationError("Provide either file or source_url, not both.")
        return attrs


class SessionStatusSerializer(serializers.ModelSerializer):
    session_id = serializers.UUIDField(source="id", read_only=True)
    error_message = serializers.SerializerMethodField()

    class Meta:
        model = VideoSession
        fields = ["session_id", "status", "current_step", "progress", "error_message"]

    def get_error_message(self, obj):
        return obj.error_message if obj.error_message else None


class ChatMessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ChatMessage
        fields = ["id", "role", "content", "created_at"]


class SessionDetailSerializer(serializers.ModelSerializer):
    chat_history = ChatMessageSerializer(source="chat_messages", many=True, read_only=True)

    class Meta:
        model = VideoSession
        fields = [
            "id",
            "title",
            "source_type",
            "source_url",
            "language",
            "status",
            "current_step",
            "progress",
            "summary",
            "transcript",
            "action_items",
            "key_decisions",
            "open_questions",
            "chat_history",
            "error_message",
            "created_at",
            "completed_at",
        ]


class SessionListSerializer(serializers.ModelSerializer):
    class Meta:
        model = VideoSession
        fields = ["id", "title", "source_type", "status", "language", "created_at"]


class ChatRequestSerializer(serializers.Serializer):
    question = serializers.CharField(allow_blank=False, trim_whitespace=True, max_length=2000)


class ActionItemUpdateSerializer(serializers.Serializer):
    item_id = serializers.IntegerField(min_value=1)
    completed = serializers.BooleanField()

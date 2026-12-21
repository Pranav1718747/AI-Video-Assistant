import uuid
from django.core.exceptions import ValidationError
from django.db import models


class VideoSession(models.Model):
    class SourceType(models.TextChoices):
        YOUTUBE = "youtube", "YouTube"
        UPLOAD = "upload", "Upload"

    class Language(models.TextChoices):
        ENGLISH = "english", "English"
        HINGLISH = "hinglish", "Hinglish"

    class Status(models.TextChoices):
        PENDING = "pending", "Pending"
        PROCESSING = "processing", "Processing"
        READY = "ready", "Ready"
        FAILED = "failed", "Failed"

    class Stage(models.TextChoices):
        AUDIO_EXTRACTION = "audio_extraction", "Preparing audio"
        TRANSCRIPTION = "transcription", "Transcribing audio"
        AI_INSIGHTS = "ai_insights", "Generating AI insights"
        VECTOR_INDEXING = "vector_indexing", "Building knowledge base"
        COMPLETED = "completed", "Completed"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    source_type = models.CharField(max_length=16, choices=SourceType.choices)
    source_url = models.URLField(max_length=500, blank=True, null=True)
    uploaded_file = models.FileField(upload_to="uploads/%Y/%m/%d/", blank=True, null=True)
    language = models.CharField(max_length=16, choices=Language.choices, default=Language.ENGLISH)

    status = models.CharField(
        max_length=16,
        choices=Status.choices,
        default=Status.PENDING,
        db_index=True,
    )
    current_step = models.CharField(
        max_length=32,
        choices=Stage.choices,
        default=Stage.AUDIO_EXTRACTION,
    )
    progress = models.IntegerField(default=0)

    title = models.CharField(max_length=255, blank=True, default="")
    transcript = models.TextField(blank=True, default="")
    summary = models.TextField(blank=True, default="")
    action_items = models.JSONField(default=list, blank=True)
    key_decisions = models.JSONField(default=list, blank=True)
    open_questions = models.JSONField(default=list, blank=True)

    chroma_collection_name = models.CharField(max_length=128, blank=True, default="")
    error_message = models.TextField(blank=True, default="")

    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)
    completed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["-created_at"]),
            models.Index(fields=["status", "-created_at"]),
        ]

    def clean(self):
        has_url = bool(self.source_url and self.source_url.strip())
        has_file = bool(self.uploaded_file)

        if self.source_type == self.SourceType.YOUTUBE:
            if not has_url or has_file:
                raise ValidationError("YouTube sessions must provide source_url and no uploaded_file.")
        elif self.source_type == self.SourceType.UPLOAD:
            if not has_file or has_url:
                raise ValidationError("Upload sessions must provide uploaded_file and no source_url.")

    def __str__(self):
        return f"{self.title or self.id} ({self.status})"


class ChatMessage(models.Model):
    class Role(models.TextChoices):
        USER = "user", "User"
        ASSISTANT = "assistant", "Assistant"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    session = models.ForeignKey(
        VideoSession,
        on_delete=models.CASCADE,
        related_name="chat_messages",
    )
    role = models.CharField(max_length=16, choices=Role.choices)
    content = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["created_at"]
        indexes = [
            models.Index(fields=["session", "created_at"]),
        ]

    def __str__(self):
        return f"{self.session_id} [{self.role}]"

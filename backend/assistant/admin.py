from django.contrib import admin
from assistant.models import ChatMessage, VideoSession


@admin.register(VideoSession)
class VideoSessionAdmin(admin.ModelAdmin):
    list_display = ("id", "title", "source_type", "language", "status", "progress", "created_at")
    list_filter = ("status", "source_type", "language")
    search_fields = ("id", "title", "source_url")


@admin.register(ChatMessage)
class ChatMessageAdmin(admin.ModelAdmin):
    list_display = ("id", "session", "role", "created_at")
    list_filter = ("role",)

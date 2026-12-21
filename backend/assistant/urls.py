from django.urls import path
from assistant.views import (
    SessionActionItemsView,
    SessionChatView,
    SessionDetailView,
    SessionListCreateView,
    SessionStatusView,
)

urlpatterns = [
    path("sessions/", SessionListCreateView.as_view(), name="session-list-create"),
    path("sessions/<uuid:session_id>/", SessionDetailView.as_view(), name="session-detail"),
    path("sessions/<uuid:session_id>/status/", SessionStatusView.as_view(), name="session-status"),
    path(
        "sessions/<uuid:session_id>/action-items/",
        SessionActionItemsView.as_view(),
        name="session-action-items",
    ),
    path("sessions/<uuid:session_id>/chat/", SessionChatView.as_view(), name="session-chat"),
]

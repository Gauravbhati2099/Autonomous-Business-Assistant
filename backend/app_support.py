"""Shared helpers for the FastAPI application lifecycle, logging, and persistence."""

import logging
import time
from collections import deque
from uuid import uuid4

from langchain_core.messages import HumanMessage, SystemMessage

from observability.telemetry import current_trace_context


logger = logging.getLogger("persistent_chat.api")


def create_log_buffer():
    """Create the in-memory log buffer used by the API."""
    return deque(maxlen=200)


def add_log(app, level, message, **meta):
    """Append a trace-aware log entry to the app state."""
    meta = {**current_trace_context(), **meta}
    app.state.logs.appendleft(
        {
            "time": time.strftime("%Y-%m-%d %H:%M:%S"),
            "level": level,
            "message": message,
            "meta": meta,
        }
    )

    log_method = getattr(logger, level, logger.info)
    log_method(message, extra={"meta": meta})


def now_iso():
    """Return the current UTC time formatted as ISO 8601."""
    return time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())


def now_ns():
    """Return the current time in nanoseconds."""
    return time.time_ns()


def conversation_namespace(user_id):
    """Return the storage namespace for conversations."""
    return ("conversations", user_id)


def message_namespace(user_id, conversation_id):
    """Return the storage namespace for conversation messages."""
    return ("messages", user_id, conversation_id)


def find_conversation(store, user_id, conversation_id):
    """Find a stored conversation by ID."""
    conversations = store.search(conversation_namespace(user_id), limit=1000)

    for conversation in conversations:
        if conversation.key == conversation_id:
            return conversation.value

    return None


def upsert_conversation(store, user_id, conversation_id, title=None):
    """Create or update a conversation record."""
    existing = find_conversation(store, user_id, conversation_id)
    timestamp = now_iso()

    value = {
        "conversation_id": conversation_id,
        "user_id": user_id,
        "title": title or (existing or {}).get("title") or "New Conversation",
        "created_at": (existing or {}).get("created_at") or timestamp,
        "updated_at": timestamp,
    }

    print("\nPUTTING CONVERSATION")
    print("Namespace:", conversation_namespace(user_id))
    print("Key:", conversation_id)

    store.put(
        conversation_namespace(user_id),
        conversation_id,
        value,
    )

    print("\nVERIFYING...")

    stored = store.search(
        conversation_namespace(user_id),
        limit=1000,
    )

    print([x.key for x in stored])

    return value


def title_from_message(message):
    """Build a short fallback title from the user message."""
    message = " ".join(message.split())
    if not message:
        return "New Conversation"
    if len(message) > 48:
        return message[:48] + "..."
    return message


def clean_thread_title(title):
    """Normalize an LLM-generated thread title."""
    title = (title or "").strip().strip("\"'` ")
    title = " ".join(title.split())

    if not title:
        return "New Conversation"
    if len(title) > 54:
        return title[:54] + "..."
    return title


def append_message(store, user_id, conversation_id, role, content):
    """Persist a single conversation message."""
    message_id = str(uuid4())
    value = {
        "message_id": message_id,
        "role": role,
        "content": content,
        "created_at": now_iso(),
        "created_at_ns": now_ns(),
    }
    store.put(message_namespace(user_id, conversation_id), message_id, value)
    return value


def recent_user_messages(store, user_id, conversation_id, limit=6):
    """Return recent user-authored messages for memory extraction."""
    messages = store.search(message_namespace(user_id, conversation_id), limit=1000)
    values = [
        {"message_id": item.key, **item.value}
        for item in messages
    ]
    values.sort(key=message_sort_key)
    return [m.get("content", "") for m in values if m.get("role") == "user"][-limit:]


def memory_sort_key(item):
    """Sort memories by latest timestamp metadata."""
    value = item.value
    return (
        value.get("updated_at_ns")
        or value.get("created_at_ns")
        or value.get("updated_at")
        or value.get("created_at")
        or ""
    )


def message_sort_key(message):
    """Sort messages in chronological order."""
    return (
        message.get("created_at") or "",
        message.get("created_at_ns") or 0,
        message.get("message_id") or "",
    )

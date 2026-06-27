"""Conversation management routes for persistent chat sessions."""

from fastapi import APIRouter, Request, HTTPException
from uuid import uuid4

from observability.telemetry import get_tracer
from models.models import ConversationRequest
from app_support import upsert_conversation, conversation_namespace, message_namespace, message_sort_key, find_conversation

router = APIRouter()
tracer = get_tracer(__name__)


@router.post("/conversations")
def create_conversation(payload: ConversationRequest, request: Request):
    with tracer.start_as_current_span("conversation.create") as span:
        store = request.app.state.store
        conversation_id = str(uuid4())
        span.set_attribute("app.user_id", payload.user_id)
        span.set_attribute("app.conversation_id", conversation_id)
        if payload.user_id == "string":
            raise HTTPException(
                status_code=400,
                detail="Invalid user_id",
            )
        return upsert_conversation(store, payload.user_id, conversation_id, payload.title or "New Conversation")


@router.get("/conversations/{user_id}")
def list_conversations(user_id: str, request: Request):
    store = request.app.state.store

    conversations = store.search(
        conversation_namespace(user_id),
        limit=1000,
    )

    values = [
        {
            "conversation_id": item.key,
            **item.value,
        }
        for item in conversations
    ]

    print(values)

    return {
        "user_id": user_id,
        "conversations": values,
    }


@router.get("/history/{user_id}/{conversation_id}")
def conversation_history(user_id: str, conversation_id: str, request: Request):
    store = request.app.state.store
    messages = store.search(message_namespace(user_id, conversation_id), limit=1000)
    values = [{"message_id": item.key, **item.value} for item in messages]
    values.sort(key=message_sort_key)
    return {"user_id": user_id, "conversation_id": conversation_id, "messages": values}


@router.delete("/conversations/{user_id}/{conversation_id}")
def delete_conversation(
    user_id: str,
    conversation_id: str,
    request: Request,
):
    store = request.app.state.store

    print("DELETE ROUTE CALLED")

    before = store.search(
        conversation_namespace(user_id),
        limit=1000,
    )

    print(
        "BEFORE:",
        [x.key for x in before]
    )

    store.delete(
        conversation_namespace(user_id),
        conversation_id,
    )

    after = store.search(
        conversation_namespace(user_id),
        limit=1000,
    )

    print(
        "AFTER:",
        [x.key for x in after]
    )

    return {"ok": True}

@router.get("/debug/{user_id}/{conversation_id}")
def debug(user_id: str, conversation_id: str, request: Request):
    store = request.app.state.store

    conv = find_conversation(
        store,
        user_id,
        conversation_id,
    )

    msgs = store.search(
        message_namespace(
            user_id,
            conversation_id,
        ),
        limit=1000,
    )

    return {
        "conversation_exists": conv is not None,
        "message_count": len(msgs),
        "message_namespace": message_namespace(
            user_id,
            conversation_id,
        ),
    }
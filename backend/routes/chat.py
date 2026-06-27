"""Chat and memory routes for the FastAPI application."""

# import threading
import time
from app_support import logger
from fastapi import APIRouter, Request, Query
from langchain_core.messages import HumanMessage
from workers.process_memory import process_memory 
from observability.telemetry import get_tracer
from models.models import ChatRequest
# from nodes.memory.memory_worker import start_memory_worker
from app_support import add_log
from fastapi import HTTPException
from app_support import find_conversation, title_from_message,upsert_conversation
router = APIRouter()
tracer = get_tracer(__name__)
MAX_MESSAGE_LENGTH = 10000

@router.post("/chat")
def chat(request: Request, payload: ChatRequest):
    """Process a chat request."""

    graph = request.app.state.graph
    store = request.app.state.store

    # --------------------------------------------------
    # Basic Validation
    # --------------------------------------------------

    if payload.user_id == "string":
        raise HTTPException(
            status_code=400,
            detail="Invalid user_id",
        )

    if payload.conversation_id == "string":
        raise HTTPException(
            status_code=400,
            detail="Invalid conversation_id",
        )

    message = payload.message.strip()

    if not message:
        raise HTTPException(
            status_code=400,
            detail="Message cannot be empty",
        )

    if len(message) > MAX_MESSAGE_LENGTH:
        raise HTTPException(
            status_code=400,
            detail=f"Message exceeds {MAX_MESSAGE_LENGTH} characters",
        )

    # --------------------------------------------------
    # Conversation Validation
    # --------------------------------------------------

    conversation = find_conversation(
        store,
        payload.user_id,
        payload.conversation_id,
    )

    if not conversation:
        raise HTTPException(
            status_code=404,
            detail="Conversation not found",
        )

    # Auto-title the first message
    if conversation["title"] == "New Conversation":
        upsert_conversation(
            store,
            payload.user_id,
            payload.conversation_id,
            title=title_from_message(message),
        )

    # --------------------------------------------------
    # Graph Execution
    # --------------------------------------------------

    with tracer.start_as_current_span("chat.invoke") as span:

        span.set_attribute(
            "app.user_id",
            payload.user_id,
        )

        span.set_attribute(
            "app.conversation_id",
            payload.conversation_id,
        )

        span.set_attribute(
            "app.message_length",
            len(message),
        )

        start = time.perf_counter()

        try:

            print("\n" + "=" * 80)
            print("CHAT REQUEST")
            print("=" * 80)
            print(f"User          : {payload.user_id}")
            print(f"Conversation  : {payload.conversation_id}")
            print(f"Message       : {message}")
            print("=" * 80)

            with tracer.start_as_current_span(
                "langgraph.invoke"
            ):

                result = graph.invoke(
                    {
                        "messages": [
                            HumanMessage(
                                content=message
                            )
                        ]
                    },
                    config={
                        "configurable": {
                            "user_id": payload.user_id,
                            "thread_id": (
                                f"{payload.user_id}:"
                                f"{payload.conversation_id}"
                            ),
                            "catalog_cache":
                                request.app.state.catalog_cache,
                            "document_requests":
                                request.app.state.document_requests,
                            "document_requests_url":
                                request.app.state.document_requests_url,
                        }
                    },
                )

        except Exception as e:

            logger.exception(
                "Graph invoke failed"
            )

            print("\n" + "=" * 80)
            print("GRAPH INVOCATION FAILED")
            print("=" * 80)
            print(type(e).__name__)
            print(str(e))
            print("=" * 80)

            import traceback
            traceback.print_exc()

            # During debugging we want the full traceback
            raise

        # --------------------------------------------------
        # Response Extraction
        # --------------------------------------------------

        final_message = result["messages"][-1]

        response = (
            final_message.content
            if hasattr(final_message, "content")
            else str(final_message)
        )

        duration_ms = (
            time.perf_counter() - start
        ) * 1000

        span.set_attribute(
            "app.response_length",
            len(response),
        )

        span.set_attribute(
            "app.duration_ms",
            round(duration_ms, 2),
        )

        add_log(
            request.app,
            "info",
            "chat",
            user_id=payload.user_id,
            conversation_id=payload.conversation_id,
            duration_ms=round(duration_ms, 2),
        )

        # --------------------------------------------------
        # Queue Memory Worker
        # --------------------------------------------------

        try:

            print("QUEUEING MEMORY JOB")

            process_memory.send(
                payload.user_id,
                message,
            )

        except Exception:

            logger.exception(
                "Failed to queue memory worker"
            )

            add_log(
                request.app,
                "error",
                "memory worker queue failed",
                user_id=payload.user_id,
                conversation_id=payload.conversation_id,
            )

        # --------------------------------------------------
        # Success
        # --------------------------------------------------

        return {
            "response": response,
            "user_id": payload.user_id,
            "conversation_id": payload.conversation_id,
            "duration_ms": round(duration_ms, 2),
        }

@router.get("/memories/{user_id}")
def get_memories(user_id: str, request: Request):
    store = request.app.state.store
    memories = store.search(("memories", user_id), limit=1000)
    memories.sort(key=lambda item: item.value.get("updated_at_ns") or item.value.get("created_at_ns") or item.value.get("updated_at") or item.value.get("created_at") or "", reverse=True)
    return {"count": len(memories), "memories": [{"key": m.key, **m.value} for m in memories]}


@router.get("/profile/{user_id}")
def get_profile(user_id: str, request: Request):
    store = request.app.state.store
    memories = store.search(("memories", user_id), limit=1000)
    memories.sort(key=lambda item: item.value.get("updated_at_ns") or item.value.get("created_at_ns") or item.value.get("updated_at") or item.value.get("created_at") or "", reverse=True)
    profile = [m.value for m in memories if m.value.get("scope") == "user"]
    return {"user_id": user_id, "profile": profile}


@router.get("/memory/search")
def search_memories(
    request: Request,
    user_id: str = Query(..., description="User whose memories should be searched"),
    query: str = Query(..., description="Search text to match against stored memories"),
):
    store = request.app.state.store
    results = store.search(("memories", user_id), query=query, limit=10)
    return {"query": query, "results": [{"key": m.key, **m.value} for m in results]}


@router.get("/stats/{user_id}")
def memory_stats(user_id: str, request: Request):
    store = request.app.state.store
    memories = store.search(("memories", user_id), limit=1000)
    user_count = 0
    assistant_count = 0
    for memory in memories:
        scope = memory.value.get("scope")
        if scope == "user":
            user_count += 1
        elif scope == "assistant":
            assistant_count += 1
    return {"total_memories": len(memories), "user_memories": user_count, "assistant_memories": assistant_count}


@router.delete("/memories/{user_id}")
def delete_memories(user_id: str, request: Request):
    from nodes.memory.delete_memory import clear_user_memories
    return {"deleted": clear_user_memories(request.app.state.store, user_id)}

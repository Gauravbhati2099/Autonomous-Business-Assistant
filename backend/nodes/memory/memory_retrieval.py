"""Retrieve relevant memories for a user from persistent storage."""

from datetime import datetime, UTC
import time

from langchain_core.messages import HumanMessage

from observability.telemetry import get_tracer
from observability.utils import log_time
from services.cache import (
    get_cached_memories,
    set_cached_memories,
)
from utils.cache_keys import (
    memory_cache_key,
)

tracer = get_tracer(__name__)

MAX_MEMORIES_RETURNED = 5
SEARCH_LIMIT = 10
SIMILARITY_THRESHOLD = 0.40


def memory_rank(memory):
    value = memory.value

    importance = value.get("importance", 0)
    confidence = value.get("confidence", 0)
    access_count = value.get("access_count", 0)

    updated_at = value.get("updated_at")
    recency_bonus = 0

    if updated_at:
        try:
            age_days = (
                datetime.now(UTC)
                - datetime.fromisoformat(updated_at)
            ).days
            recency_bonus = max(0, 30 - age_days)
        except Exception:
            pass

    similarity = getattr(memory, "score", 0)

    score = (
        similarity * 1000
        + importance * 50
        + confidence * 20
        + access_count * 5
        + recency_bonus
    )

    return {
        "score": score,
        "similarity": similarity,
    }


def filter_expired_memories(memories):
    now = datetime.now(UTC)
    filtered = []

    for memory in memories:
        expires_at = memory.value.get("expires_at")

        if not expires_at:
            filtered.append(memory)
            continue

        try:
            expiry = datetime.fromisoformat(expires_at)

            if expiry < now:
                continue

        except Exception:
            pass

        filtered.append(memory)

    return filtered


def retrieve_memory(state, config, store):
    with tracer.start_as_current_span("retrieve_memory") as span:
        start = time.perf_counter()

        user_id = config["configurable"]["user_id"]

        latest_message = ""

        for message in reversed(state.get("messages", [])):
            if isinstance(message, HumanMessage):
                latest_message = message.content
                break

        cache_key = memory_cache_key(
            user_id,
            latest_message,
        )

        cache_lookup_start = time.perf_counter()

        cached = get_cached_memories(cache_key)

        cache_lookup_ms = (
            time.perf_counter()
            - cache_lookup_start
        ) * 1000

        print(f"[CACHE_LOOKUP_MS] {cache_lookup_ms:.2f}")

        if cached:
            print(f"[CACHE HIT] {cache_key}")
            return {
                "memories": cached
            }

        print(f"[CACHE MISS] {cache_key}")

        search_start = time.perf_counter()

        try:
            if latest_message.strip():
                memories = store.search(
                    ("memories", user_id),
                    query=latest_message,
                    limit=SEARCH_LIMIT,
                )
            else:
                memories = store.search(
                    ("memories", user_id),
                    limit=SEARCH_LIMIT,
                )

        except Exception:
            memories = store.search(
                ("memories", user_id),
                limit=SEARCH_LIMIT,
            )

        search_ms = (
            time.perf_counter()
            - search_start
        ) * 1000

        memories = [
            m for m in memories
            if getattr(m, "score", 0) >= SIMILARITY_THRESHOLD
        ]

        memories = filter_expired_memories(memories)

        ranked_memories = []

        for memory in memories:
            rank_data = memory_rank(memory)

            ranked_memories.append(
                (
                    memory,
                    rank_data["score"],
                )
            )

        ranked_memories.sort(
            key=lambda x: x[1],
            reverse=True,
        )

        memories = [
            memory
            for memory, _
            in ranked_memories[:MAX_MEMORIES_RETURNED]
        ]

        for memory in memories:
            print(f"[ACCESS QUEUED] {memory.key}")
            # update_memory_access.send(
            #     user_id,
            #     memory.key,
            # )

        memory_payload = {
            "count": len(memories),
            "memories": [],
        }

        for memory in memories:
            value = memory.value

            memory_payload["memories"].append(
                {
                    "key": memory.key,
                    "scope": value.get("scope", "user"),
                    "content": value.get("content", ""),
                    "category": value.get("category", "unknown"),
                    "attribute": value.get("attribute"),
                    "importance": value.get("importance", 0),
                    "confidence": value.get("confidence", 0),
                    "reason": value.get("reason"),
                    "created_at": value.get("created_at"),
                    "updated_at": value.get("updated_at"),
                    "expires_at": value.get("expires_at"),
                    "access_count": value.get("access_count", 0),
                    "last_accessed": value.get("last_accessed"),
                }
            )

        set_cached_memories(
            cache_key,
            memory_payload,
        )

        print(f"[CACHE STORE] {cache_key}")
        print(f"[SEARCH_MS] {search_ms:.2f}")
        print(
            f"[TOTAL_MS] "
            f"{(time.perf_counter()-start)*1000:.2f}"
        )

        span.add_event(
            "memory_search_completed"
        )

        log_time(
            "retrieve_memory",
            start,
        )

        return {
            "memories": memory_payload
        }

"""Memory persistence helpers for storing and cleaning user memories."""

from __future__ import annotations

from datetime import datetime, UTC, timedelta
from uuid import uuid4


MEMORY_TTLS = {
    "identity": 90,
    "preference": 90,
    "project": 30,
    "project_context": 14,
    "goal": 60,
    "fact": 30,
}

MEMORY_LIMITS = {
    "identity": 10,
    "preference": 20,
    "project": 20,
    "project_context": 30,
    "goal": 20,
    "fact": 20,
}

SINGLE_VALUE_ATTRIBUTES = {
    "name",
    "occupation",
    "current_company",
    "location",
}

STALE_DAYS = 180


def memory_namespace(user_id: str):
    """Return the storage namespace used for user memories."""
    return ("memories", user_id)


def build_expiry(category: str):
    """Return the expiry timestamp for a memory category."""
    return datetime.now(UTC) + timedelta(days=MEMORY_TTLS.get(category, 30))


def memory_score(item):
    """Score memory eviction priority using importance and access count."""
    value = item.value
    return (value.get("importance", 0) * 10) + value.get("access_count", 0)


def evict_if_needed(store, user_id, category):
    """Evict the lowest-priority memory when a category exceeds its limit."""
    limit = MEMORY_LIMITS.get(category)
    if limit is None:
        return

    memories = store.search(memory_namespace(user_id), limit=1000)
    category_memories = [memory for memory in memories if memory.value.get("category") == category]
    if len(category_memories) < limit:
        return

    category_memories.sort(key=memory_score)
    store.delete(memory_namespace(user_id), category_memories[0].key)


def replace_single_value_memory(store, user_id, memory):
    """Replace an existing single-value memory when the attribute matches."""
    attribute = memory.get("attribute")
    if attribute not in SINGLE_VALUE_ATTRIBUTES:
        return False

    existing = store.search(memory_namespace(user_id), limit=1000)
    for item in existing:
        if item.value.get("attribute") == attribute:
            existing_memory = item.value
            memory["created_at"] = existing_memory.get("created_at")
            memory["updated_at"] = datetime.now(UTC).isoformat()
            memory["expires_at"] = build_expiry(memory.get("category")).isoformat()
            memory["access_count"] = existing_memory.get("access_count", 0)
            memory["last_accessed"] = existing_memory.get("last_accessed")
            store.put(memory_namespace(user_id), item.key, memory)
            return True

    return False


def mark_memory_accessed(store, user_id, memory):
    """Update access metadata after a memory is retrieved."""
    value = dict(memory.value)
    value["access_count"] = value.get("access_count", 0) + 1
    value["last_accessed"] = datetime.now(UTC).isoformat()
    store.put(memory_namespace(user_id), memory.key, value)


def is_duplicate_memory(store, user_id, memory):
    """Return `True` when the memory already exists by exact or semantic match."""
    content = memory.get("content", "").strip()
    category = memory.get("category")
    attribute = memory.get("attribute")
    if not content:
        return False

    normalized = " ".join(content.lower().split())
    existing_memories = store.search(memory_namespace(user_id), limit=1000)

    for item in existing_memories:
        existing_content = item.value.get("content", "")
        existing_category = item.value.get("category")
        existing_attribute = item.value.get("attribute")
        existing_normalized = " ".join(existing_content.lower().split())

        if (
            existing_category == category
            and existing_normalized == normalized
            and (
                existing_attribute == attribute
                or existing_attribute is None
                or attribute is None
                or (
                    existing_attribute in SINGLE_VALUE_ATTRIBUTES
                    and attribute in SINGLE_VALUE_ATTRIBUTES
                )
            )
        ):
            return True

    try:
        similar = store.search(memory_namespace(user_id), query=content, limit=5)
        for item in similar:
            score = getattr(item, "score", 0)
            existing_category = item.value.get("category")
            existing_attribute = item.value.get("attribute")
            if existing_category != category:
                continue
            if existing_attribute not in {attribute, None}:
                continue
            if score >= 0.95:
                print("[MEMORY] semantic duplicate score=", f"{score:.3f}")
                return True
    except Exception:
        pass

    return False


def store_memory_node(*, store, user_id, memory, review):
    """Validate and persist a reviewed memory into the user namespace."""
    if not review.should_store:
        return False
    if review.importance < 7:
        return False
    if review.confidence < 0.8:
        return False

    category = memory.get("category")
    if category not in MEMORY_TTLS:
        return False

    now = datetime.now(UTC)
    memory_record = {
        **memory,
        "importance": review.importance,
        "confidence": review.confidence,
        "reason": review.reason,
        "created_at": now.isoformat(),
        "updated_at": now.isoformat(),
        "expires_at": build_expiry(category).isoformat(),
        "last_accessed": now.isoformat(),
        "access_count": 0,
    }

    if replace_single_value_memory(store, user_id, memory_record):
        print("[MEMORY] single-value memory updated")
        return True

    attribute = memory_record.get("attribute")
    if attribute not in SINGLE_VALUE_ATTRIBUTES:
        duplicate = is_duplicate_memory(store, user_id, memory_record)
        if duplicate:
            print("[MEMORY] duplicate skipped")
            return False

    evict_if_needed(store, user_id, category)
    store.put(memory_namespace(user_id), str(uuid4()), memory_record)
    return True


def delete_memory(store, user_id, memory_id):
    """Delete a single memory by key."""
    store.delete(memory_namespace(user_id), memory_id)


def delete_user_memories(store, user_id):
    """Delete all memories for the current user and return the count."""
    memories = store.search(memory_namespace(user_id), limit=10000)
    deleted = 0
    for memory in memories:
        store.delete(memory_namespace(user_id), memory.key)
        deleted += 1
    return deleted


def delete_expired_memories(store, user_id):
    """Delete all expired memories for the current user and return the count."""
    memories = store.search(memory_namespace(user_id), limit=10000)
    now = datetime.now(UTC)
    deleted = 0
    for memory in memories:
        expires_at = memory.value.get("expires_at")
        if not expires_at:
            continue
        try:
            expiry = datetime.fromisoformat(expires_at)
        except Exception:
            continue
        if expiry < now:
            store.delete(memory_namespace(user_id), memory.key)
            deleted += 1
    return deleted


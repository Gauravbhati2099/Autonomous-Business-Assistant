"""Cleanup helpers for memory retention and audit processing."""

from datetime import datetime

from nodes.memory.memory_storage import (
    MEMORY_LIMITS,
    SINGLE_VALUE_ATTRIBUTES,
    memory_namespace,
    memory_score,
)


MAX_ERRORS = 100
STALE_DAYS = 180


def add_error(stats, error):
    """Append an audit error unless the error list is already capped."""
    if len(stats["errors"]) < MAX_ERRORS:
        stats["errors"].append(str(error))


def audit_memory_node(*, store, user_id):
    """Inspect stored memories and return cleanup statistics."""
    stats = {
        "expired_deleted": 0,
        "stale_deleted": 0,
        "duplicates_deleted": 0,
        "conflicts_resolved": 0,
        "evicted": 0,
        "errors": [],
    }

    try:
        memories = store.search(memory_namespace(user_id), limit=10000)
    except Exception as exc:
        add_error(stats, f"search_failed:{exc}")
        return stats

    now = datetime.utcnow()
    active_memories = []

    for memory in memories:
        try:
            expires_at = memory.value.get("expires_at")
            if expires_at:
                expiry = datetime.fromisoformat(expires_at)
                if expiry < now:
                    store.delete(memory_namespace(user_id), memory.key)
                    stats["expired_deleted"] += 1
                    continue
            active_memories.append(memory)
        except Exception as exc:
            add_error(stats, f"expiry:{memory.key}:{exc}")

    fresh_memories = []
    for memory in active_memories:
        try:
            last_accessed = memory.value.get("last_accessed")
            if not last_accessed:
                fresh_memories.append(memory)
                continue
            access_time = datetime.fromisoformat(last_accessed)
            age_days = (now - access_time).days
            if age_days > STALE_DAYS:
                store.delete(memory_namespace(user_id), memory.key)
                stats["stale_deleted"] += 1
                continue
            fresh_memories.append(memory)
        except Exception as exc:
            add_error(stats, f"stale:{memory.key}:{exc}")

    deduped_memories = []
    seen_contents = {}

    for memory in fresh_memories:
        try:
            content = memory.value.get("content", "").strip().lower()
            if not content:
                continue
            if content in seen_contents:
                store.delete(memory_namespace(user_id), memory.key)
                stats["duplicates_deleted"] += 1
                continue
            seen_contents[content] = memory.key
            deduped_memories.append(memory)
        except Exception as exc:
            add_error(stats, f"dedupe:{memory.key}:{exc}")

    attribute_groups = {}
    for memory in deduped_memories:
        try:
            attribute = memory.value.get("attribute")
            if attribute not in SINGLE_VALUE_ATTRIBUTES:
                continue
            attribute_groups.setdefault(attribute, []).append(memory)
        except Exception as exc:
            add_error(stats, f"attribute:{memory.key}:{exc}")

    for attribute, group in attribute_groups.items():
        try:
            if len(group) <= 1:
                continue
            group.sort(key=lambda item: item.value.get("updated_at", ""), reverse=True)
            for duplicate in group[1:]:
                store.delete(memory_namespace(user_id), duplicate.key)
                stats["conflicts_resolved"] += 1
        except Exception as exc:
            add_error(stats, f"conflict:{attribute}:{exc}")

    try:
        memories = store.search(memory_namespace(user_id), limit=10000)
        category_groups = {}
        for memory in memories:
            category = memory.value.get("category")
            category_groups.setdefault(category, []).append(memory)

        for category, items in category_groups.items():
            limit = MEMORY_LIMITS.get(category)
            if limit is None or len(items) <= limit:
                continue
            items.sort(key=memory_score)
            for victim in items[: len(items) - limit]:
                store.delete(memory_namespace(user_id), victim.key)
                stats["evicted"] += 1
    except Exception as exc:
        add_error(stats, f"limits:{exc}")

    return stats


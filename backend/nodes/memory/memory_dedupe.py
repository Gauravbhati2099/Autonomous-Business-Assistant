"""Deduplication helpers for memory extraction and storage."""

from nodes.memory.store_memory import SINGLE_VALUE_ATTRIBUTES


def merge_memory_candidates(candidates):
    """Merge extracted and fallback memories while preferring structured facts."""
    merged = []
    seen = {}

    for memory in candidates:
        if isinstance(memory, dict):
            content = memory.get("content", "")
            category = memory.get("category")
            attribute = memory.get("attribute")
            scope = memory.get("scope")
        else:
            content = getattr(memory, "content", "")
            category = getattr(memory, "category", None)
            attribute = getattr(memory, "attribute", None)
            scope = getattr(memory, "scope", None)

        normalized = " ".join(content.lower().split())

        if len(normalized) < 10:
            continue
        if scope != "user":
            continue

        if not isinstance(memory, dict):
            memory = {
                "content": memory.content,
                "category": memory.category,
                "attribute": getattr(memory, "attribute", None),
                "scope": memory.scope,
            }

        key = (category, normalized)
        existing = seen.get(key)

        if existing is not None:
            existing_attribute = existing.get("attribute")
            if existing_attribute and not attribute:
                continue
            if attribute and not existing_attribute:
                seen[key] = memory
                continue
            if existing_attribute == attribute:
                continue
            if existing_attribute in SINGLE_VALUE_ATTRIBUTES and attribute in SINGLE_VALUE_ATTRIBUTES:
                continue

        if attribute is None:
            structured_seen = any(
                existing_memory.get("category") == category
                and " ".join(str(existing_memory.get("content", "")).lower().split()) == normalized
                and existing_memory.get("attribute") in SINGLE_VALUE_ATTRIBUTES
                for existing_memory in seen.values()
            )
            if structured_seen:
                continue

        seen[key] = memory
        merged.append(memory)

    return merged


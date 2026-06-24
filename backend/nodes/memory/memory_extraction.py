"""Memory extraction helpers for turning recent messages into candidate memories."""

from __future__ import annotations

import re

from langchain_core.messages import HumanMessage

from models.memory_models import memory_extractor
from utils.prompt_loader import load_prompt
from nodes.memory.memory_dedupe import merge_memory_candidates


MAX_MEMORIES_PER_PASS = 2

VALID_CATEGORIES = {
    "identity",
    "preference",
    "project",
    "project_context",
    "goal",
    "fact",
}

TRIVIAL_MESSAGES = {
    "hi",
    "hello",
    "hey",
    "thanks",
    "thank you",
    "ok",
    "okay",
    "good morning",
    "good afternoon",
    "good evening",
}


def extract_fallback_memories(messages: list[str]) -> list[dict]:
    """Extract explicit facts with lightweight rules when the model misses them."""
    memories = []

    for text in messages:
        text = text.strip()
        if not text:
            continue
        if text.startswith(("/", "!", "#")):
            continue
        if text.lower() in TRIVIAL_MESSAGES:
            continue

        patterns = [
            (r"\bmy name is\s+(.+)", "identity", "name", "User's name is {}"),
            (r"\bi am a[n]?\s+(.+)", "identity", "occupation", "User is a {}"),
            (r"\bi work at\s+(.+)", "identity", "current_company", "User works at {}"),
            (r"\bi live in\s+(.+)", "identity", "location", "User lives in {}"),
            (r"\bi am building\s+(.+)", "project", None, "User is building {}"),
            (r"\bi prefer\s+(.+)", "preference", None, "User prefers {}"),
            (r"\bi want to\s+(.+)", "goal", None, "User wants to {}"),
        ]

        for pattern, category, attribute, template in patterns:
            match = re.search(pattern, text, re.IGNORECASE)
            if not match:
                continue
            value = match.group(1).strip()
            if category == "goal" and len(value.split()) < 3:
                continue
            memory = {
                "content": template.format(value),
                "category": category,
                "scope": "user",
            }
            if attribute:
                memory["attribute"] = attribute
            memories.append(memory)

    return memories[:MAX_MEMORIES_PER_PASS]


def extract_candidate_memories(state) -> list[dict]:
    """Extract and merge candidate memories from the current chat state."""
    human_messages = []

    for message in state.get("messages", []):
        if not isinstance(message, HumanMessage):
            continue

        content = message.content.strip()
        if not content:
            continue
        if content.startswith(("/", "!", "#")):
            continue
        if content.lower() in TRIVIAL_MESSAGES:
            continue
        human_messages.append(content)

    if not human_messages:
        return []

    recent_messages = human_messages[-3:]
    fallback_memories = extract_fallback_memories(recent_messages)

    recent_message_text = "\n".join(
        f"{index}. {message}" for index, message in enumerate(recent_messages, start=1)
    )

    prompt = load_prompt("memory_extraction.txt").format(
        recent_message_text=recent_message_text
    )

    try:
        result = memory_extractor.invoke(prompt)
        extracted_memories = getattr(result, "memories", []) or []
    except Exception:
        extracted_memories = []

    merged_memories = merge_memory_candidates(extracted_memories + fallback_memories)

    filtered_memories = []
    for memory in merged_memories:
        if isinstance(memory, dict):
            content = memory.get("content", "")
            category = memory.get("category")
            scope = memory.get("scope")
        else:
            content = getattr(memory, "content", "")
            category = getattr(memory, "category", None)
            scope = getattr(memory, "scope", None)

        normalized = " ".join(content.lower().split())
        if len(normalized) < 10:
            continue
        if category not in VALID_CATEGORIES:
            continue
        if scope != "user":
            continue
        filtered_memories.append(memory)

    return filtered_memories[:MAX_MEMORIES_PER_PASS]


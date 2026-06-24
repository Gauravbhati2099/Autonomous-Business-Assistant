from typing import TypedDict

from langchain_core.messages import (
    BaseMessage,
)


class MemoryState(
    TypedDict,
    total=False,
):

    messages: list[BaseMessage]

    candidate_memories: list

    reviewed_memories: list

    stored_count: int

    audit_stats: dict
"""State model for the dedicated memory-processing graph."""

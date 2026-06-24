"""Compatibility wrapper for memory extraction."""

from nodes.memory.memory_extraction import extract_candidate_memories


def update_memory_node(state, config):
    """Extract candidate memories from the current graph state."""
    _ = config
    return {"candidate_memories": extract_candidate_memories(state)}


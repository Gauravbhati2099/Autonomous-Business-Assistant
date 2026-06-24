"""Build the auxiliary graph that handles memory review and storage."""
from pathlib import Path

from langgraph.graph import (
    StateGraph,
    END,
)

from models.memory_state import MemoryState
from nodes.memory.update_memory import update_memory_node
from nodes.memory.memory_graph_nodes import (
    review_memory_graph_node,
    store_memory_graph_node,
    audit_memory_graph_node,
)


def build_memory_graph():
    """Create and compile the memory-processing graph."""
    graph = StateGraph(
        MemoryState
    )

    graph.add_node(
        "update_memory",
        update_memory_node,
    )

    graph.add_node(
        "review_memory",
        review_memory_graph_node,
    )

    graph.add_node(
        "store_memory",
        store_memory_graph_node,
    )

    graph.add_node(
        "audit_memory",
        audit_memory_graph_node,
    )

    graph.set_entry_point(
        "update_memory"
    )

    graph.add_edge(
        "update_memory",
        "review_memory",
    )

    graph.add_edge(
        "review_memory",
        "store_memory",
    )

    graph.add_edge(
        "store_memory",
        "audit_memory",
    )

    graph.add_edge(
        "audit_memory",
        END,
    )

    return graph.compile()

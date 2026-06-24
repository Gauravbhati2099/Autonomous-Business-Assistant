"""Build the main persistent chat state graph used by the backend."""
from langgraph.graph import (
    StateGraph,
    START,
    END
)

from nodes.identity.resolve_identity import resolve_identity
from nodes.identity.build_scope import build_auth_scope
from nodes.auth.access_denied import deny_access
from nodes.auth.authorize_request import authorize_request
from nodes.catalog.catalog import catalog_node
from nodes.chat.chat_node import generate_chat_response
from nodes.email.document_request_node import document_request_node
from nodes.email.document_status_node import document_status_node
from nodes.memory.retrieve_memory import retrieve_memory
from nodes.router.command_router import command_router
from nodes.mongo_engine.mongo_nodes import plan_mongo_query, execute_mongo_query
from models.state import AgentState

def build_graph(
    store,
    checkpointer
):
    """Assemble and compile the main LangGraph workflow."""
    builder = StateGraph(
        AgentState
    )

    # =========================
    # Core Nodes
    # =========================

    builder.add_node(
        "resolve_identity",
        resolve_identity
    )

    builder.add_node(
        "build_scope",
        build_auth_scope
    )

    builder.add_node(
        "retrieve_memory",
        retrieve_memory
    )

    builder.add_node(
        "router",
        command_router
    )

    # =========================
    # Chat Flow
    # =========================

    builder.add_node(
        "chat",
        generate_chat_response
    )

    # =========================
    # Mongo Flow
    # =========================

    builder.add_node(
        "mongo_planner",
        plan_mongo_query
    )

    builder.add_node(
        "mongo_executor",
        execute_mongo_query
    )

    # =========================
    # Catalog Flow
    # =========================

    builder.add_node(
        "catalog",
        catalog_node
    )

    # =========================
    # Email / Document Flow
    # =========================

    builder.add_node(
        "document_request",
        document_request_node
    )

    builder.add_node(
        "document_status",
        document_status_node
    )

    # =========================
    # Auth
    # =========================

    builder.add_node(
        "authorize",
        authorize_request
    )

    builder.add_node(
        "access_denied",
        deny_access
    )

    # =========================
    # Entry Path
    # =========================

    builder.add_edge(
        START,
        "resolve_identity"
    )

    builder.add_edge(
        "resolve_identity",
        "build_scope"
    )

    builder.add_edge(
        "build_scope",
        "retrieve_memory"
    )

    builder.add_edge(
        "retrieve_memory",
        "router"
    )

    # =========================
    # Routing
    # =========================

    builder.add_conditional_edges(
        "router",
        lambda state: state["route"],
        {
            "chat": "chat",
            "mongo": "mongo_planner",
            "catalog": "catalog",
            "document_request": "document_request",
            "document_status": "document_status"
        }
    )

    # =========================
    # Mongo Authorization
    # =========================

    builder.add_edge(
        "mongo_planner",
        "authorize"
    )

    builder.add_conditional_edges(
        "authorize",
        lambda state:
            "mongo"
            if state["authorized"]
            else "denied",
        {
            "mongo": "mongo_executor",
            "denied": "access_denied"
        }
    )

    # =========================
    # Endpoints
    # =========================

    builder.add_edge(
        "mongo_executor",
        END
    )

    builder.add_edge(
        "access_denied",
        END
    )

    builder.add_edge(
        "chat",
        END
    )

    builder.add_edge(
        "catalog",
        END
    )


    builder.add_edge(
        "document_request",
        END
    )

    builder.add_edge(
        "document_status",
        END
    )

    return builder.compile(
        store=store,
        checkpointer=checkpointer
    )

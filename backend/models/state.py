"""Defines the agent state model used by the persistent chat state graph."""
from typing import Annotated
from typing_extensions import TypedDict

from langchain_core.messages import BaseMessage
from langgraph.graph.message import add_messages


class AgentState(TypedDict, total=False):

    # Chat history
    """Represents the AgentState abstraction used in backend state or processing."""
    messages: Annotated[
        list[BaseMessage],
        add_messages
    ]

    # Memory system
    memories: dict

    # Router decision
    route: str | None

    # Identity/Auth
    identity: dict | None
    auth_scope: dict | None
    authorized: bool | None

    # Mongo flow
    mongo_plan: dict | None
    mongo_results: list | None

    # Catalog flow
    catalog_query: dict | None
    catalog_results: list | None

    # Document email flow
    document_request: dict | None
    document_path: str | None
    email_sent: bool | None

    # Final answer
    answer: str | None
"""Shared LangGraph state definitions for the main assistant workflow."""

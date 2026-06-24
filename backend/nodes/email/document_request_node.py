"""Handle document request operations in the backend email/document workflow."""


from datetime import datetime,UTC
from typing import Any

from langchain_core.messages import (
    AIMessage
)
from langgraph.config import RunnableConfig
from workers.document_worker import process_document_request
from utils.request_id import generate_request_id


MAX_PENDING_REQUESTS = 3
MIN_REQUEST_LENGTH = 10


def document_request_node(
    state,
    config: RunnableConfig
):
    """Document request node."""

    print("\n" + "=" * 60)
    print("NODE: DOCUMENT_REQUEST")
    print("=" * 60)

    collection = (
        config["configurable"]
        ["document_requests"]
    )

    user_id = (
        config["configurable"]
        ["user_id"]
    )

    thread_id = (
        config["configurable"]
        ["thread_id"]
    )

    query = (
        state["messages"][-1]
        .content
        .strip()
    )

    # ---------------------------------
    # Empty request validation
    # ---------------------------------

    if not query:

        return {
            "messages": [
                AIMessage(
                    content=(
                        "Request cannot "
                        "be empty."
                    )
                )
            ]
        }

    # ---------------------------------
    # Minimum request length validation
    # ---------------------------------

    if (
        len(query)
        < MIN_REQUEST_LENGTH
    ):

        return {
            "messages": [
                AIMessage(
                    content=(
                        "Please provide "
                        "more information "
                        "about the document "
                        "you need."
                    )
                )
            ]
        }

    # ---------------------------------
    # Pending request limit
    # ---------------------------------

    active_requests = (
        collection.count_documents(
            {
                "user_id":
                    user_id,

                "status": {
                    "$in": [
                        "queued",
                        "processing",
                    ]
                }
            }
        )
    )

    if (
        active_requests
        >= MAX_PENDING_REQUESTS
    ):

        return {
            "messages": [
                AIMessage(
                    content=(
                        "You already have "
                        "3 active document "
                        "requests.\n\n"
                        "Please wait until "
                        "one completes "
                        "before creating "
                        "another."
                    )
                )
            ]
        }

    # ---------------------------------
    # Create request
    # ---------------------------------

    request_id = (
        generate_request_id()
    )

    collection.insert_one(
        {
            "request_id":
                request_id,

            "status":
                "queued",

            "request_type":
                "document",

            "channel":
                "web",

            "user_id":
                user_id,

            "conversation_id":
                thread_id,

            "created_at":
                datetime.now(UTC),

            "started_at":
                None,

            "completed_at":
                None,

            "error":
                None,

            "payload": {

                "query":
                    query
            }
        }
    )

    process_document_request.send(
        request_id
    )

    print(
        f"[REQUEST] queued "
        f"{request_id}"
    )

    return {

        "request_id":
            request_id,

        "request_status":
            "queued",

        "messages": [

            AIMessage(
                content=(
                    "Your request has "
                    "been queued.\n\n"
                    f"Reference ID: "
                    f"{request_id}\n\n"
                    "Use this reference "
                    "ID to check the "
                    "status of your "
                    "request."
                )
            )
        ]
    }

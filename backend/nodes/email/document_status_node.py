"""Handle document status lookups in the backend email/document workflow."""


from langchain_core.messages import (
    AIMessage
)

import re
from langgraph.config import RunnableConfig


def document_status_node(
    state,
    config: RunnableConfig
):
    """Document status node."""

    print("\n" + "=" * 60)
    print("NODE: DOCUMENT_STATUS")
    print("=" * 60)

    try:

        collection = (
            config["configurable"]
            ["document_requests"]
        )

        user_id = (
            config["configurable"]
            ["user_id"]
        )

        query = (
            state["messages"][-1]
            .content
            .strip()
        )

        # -------------------------
        # Try explicit DOC id
        # -------------------------

        match = re.search(
            r"DOC-[A-Z0-9\-]+",
            query,
            re.I
        )

        request = None
        request_id = None

        if match:

            request_id = (
                match.group(0)
                .upper()
            )

            request = (
                collection.find_one(
                    {
                        "request_id":
                            request_id
                    }
                )
            )

            if not request:

                return {

                    "messages": [

                        AIMessage(
                            content=(
                                "No request "
                                "was found for:\n\n"
                                f"{request_id}"
                            )
                        )
                    ]
                }

        else:

            # -------------------------
            # Latest request
            # -------------------------

            request = (
                collection.find_one(
                    {
                        "user_id":
                            user_id
                    },
                    sort=[
                        (
                            "created_at",
                            -1
                        )
                    ]
                )
            )

            if not request:

                return {

                    "messages": [

                        AIMessage(
                            content=(
                                "You do not "
                                "have any "
                                "document requests "
                                "yet."
                            )
                        )
                    ]
                }

            request_id = (
                request.get(
                    "request_id",
                    "Unknown"
                )
            )

        status = (
            request.get(
                "status",
                "unknown"
            )
        )

        created_at = (
            request.get(
                "created_at"
            )
        )

        started_at = (
            request.get(
                "started_at"
            )
        )

        completed_at = (
            request.get(
                "completed_at"
            )
        )

        error = (
            request.get(
                "error"
            )
        )

        response = (
            f"Reference ID: "
            f"{request_id}\n\n"
            f"Status: "
            f"{status}"
        )

        if created_at:

            response += (
                f"\n\nCreated:"
                f"\n{created_at}"
            )

        if started_at:

            response += (
                f"\n\nStarted:"
                f"\n{started_at}"
            )

        if completed_at:

            response += (
                f"\n\nCompleted:"
                f"\n{completed_at}"
            )

        if error:

            response += (
                f"\n\nError:"
                f"\n{error}"
            )

        if status == "queued":

            response += (
                "\n\nYour request "
                "is waiting to be "
                "processed."
            )

        elif status == "processing":

            response += (
                "\n\nYour request "
                "is currently being "
                "processed."
            )

        elif status == "completed":

            response += (
                "\n\nYour request "
                "has been completed."
            )

        elif status == "failed":

            response += (
                "\n\nYour request "
                "could not be completed."
            )

        return {

            "request_id":
                request_id,

            "request_status":
                status,

            "messages": [

                AIMessage(
                    content=response
                )
            ]
        }

    except KeyError as e:

        return {

            "messages": [

                AIMessage(
                    content=(
                        "Configuration error:\n"
                        f"{str(e)}"
                    )
                )
            ]
        }

    except Exception as e:

        return {

            "messages": [

                AIMessage(
                    content=(
                        "Unable to retrieve "
                        "request status at "
                        "this time.\n\n"
                        f"Error: {str(e)}"
                    )
                )
            ]
        }

"""Respond with an access-denied message for unauthorized backend flows."""

from langchain_core.messages import (
    AIMessage
)

def deny_access(
    state
):
    """Return the terminal message used when a request is rejected."""
    print("ACCESS DENIED NODE")

    return {

        "messages": [

            AIMessage(
                content=
                "Access denied."
            )
        ]
    }


def access_denied(state):
    """Compatibility alias for the old denial handler name."""
    return deny_access(state)



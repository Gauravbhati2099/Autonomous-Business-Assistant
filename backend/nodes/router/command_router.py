"""Route incoming requests to the correct backend workflow branch."""

def command_router(state):
    """Map the latest message to the next graph route."""
    message = (
        state["messages"][-1]
        .content
        .strip()
        .lower()
    )

    if message.startswith("/find"):
        return {"route": "mongo"}

    if message.startswith("/catalog"):
        return {"route": "catalog"}

    if message.startswith("/request"):
        return {"route": "document_request"}

    if message.startswith("/status"):
        return {"route": "document_status"}

    return {"route": "chat"}

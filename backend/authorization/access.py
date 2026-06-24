"""Access control utilities for protecting backend request flows."""
def can_access_collection(
    collection: str,
    scope: dict
):
    """Return `True` when the requested collection is allowed by scope."""
    allowed = scope.get(
        "allowed_collections",
        []
    )

    return collection in allowed

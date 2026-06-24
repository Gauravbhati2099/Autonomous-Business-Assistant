"""Resolve the identity of the current user from request state and identity sources."""
from identity.resolver import resolve_user

def resolve_identity(
    state,
    config
):
    """Resolve the user identity for the active request."""
    user_id = config["configurable"]["user_id"]

    print("LOOKUP USER:", user_id)

    identity = resolve_user(user_id)

    print("IDENTITY FOUND:", identity)

    return {
        "identity": identity
    }

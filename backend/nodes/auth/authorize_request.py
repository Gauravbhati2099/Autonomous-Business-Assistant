"""Authorize backend requests before Mongo execution is allowed."""


def authorize_request(state):
    """Check whether the planned collection is permitted by the auth scope."""
    print("\nAUTHORIZE STATE KEYS:")
    print(state.keys())

    print("\nFULL STATE:")
    print(
    {
        "route": state.get("route"),
        "authorized": state.get("authorized"),
        "message_count": len(
            state.get("messages", [])
        ),
        "memory_count": state.get(
            "memories",
            {}
        ).get(
            "count",
            0
        )
    }
)

    collection = (
        state["mongo_plan"]
        ["collection"]
    )

    allowed = (
        state["auth_scope"]
        ["allowed_collections"]
    )

    authorized = (
        collection in allowed
    )

    print("\nAUTHORIZATION")
    print("Collection:", collection)
    print("Allowed:", allowed)
    print("Authorized:", authorized)

    return {
        "authorized": authorized
    }

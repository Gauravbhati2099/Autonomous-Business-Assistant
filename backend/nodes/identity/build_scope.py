"""Build identity and scope information used to route requests and memory operations."""

def build_auth_scope(
    state
):

    """Construct and return the authorization scope for the resolved identity."""
    identity = state["identity"]

    return {

        "auth_scope": {

            "customer_id":
                identity.get(
                    "customer_id"
                ),

            "customer_type":
                identity.get(
                    "customer_type"
                ),

            "projects":
                identity.get(
                    "projects",
                    []
                ),

            "allowed_collections":
                identity.get(
                    "permissions",
                    {}
                ).get(
                    "collections",
                    []
                )
        }
    }


def build_scope(state):
    """Compatibility alias for the old scope-builder name."""
    return build_auth_scope(state)


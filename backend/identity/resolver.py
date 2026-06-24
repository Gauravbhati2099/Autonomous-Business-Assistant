"""Resolve identity data from incoming state and external identity sources."""
from identity.registry import CUSTOMER_REGISTRY

def resolve_user(
    user_id
):
    """Resolve a user profile from the registry, falling back to guest data."""
    customer = CUSTOMER_REGISTRY.get(
        user_id
    )

    if customer is None:

        customer = CUSTOMER_REGISTRY[
            "guest-user"
        ]

    return customer

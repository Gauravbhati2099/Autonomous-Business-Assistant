from nodes.memory.review_memory_node import review_memory_node
from nodes.memory.store_memory import store_memory_node
from nodes.memory.audit_memory_node import audit_memory_node


def review_memory_graph_node(
    state,
    config,
):

    reviewed = []

    for memory in state.get(
        "candidate_memories",
        []
    ):

        try:

            review = (
                review_memory_node(
                    memory
                )
            )

            reviewed.append(
                {
                    "memory": memory,
                    "review": review,
                }
            )

        except Exception:
            continue

    return {
        "reviewed_memories":
            reviewed
    }


def store_memory_graph_node(
    state,
    config,
):

    store = (
        config["configurable"]
        ["store"]
    )

    user_id = (
        config["configurable"]
        ["user_id"]
    )

    stored_count = 0

    for item in state.get(
        "reviewed_memories",
        []
    ):

        try:

            stored = (
                store_memory_node(
                    store=store,
                    user_id=user_id,
                    memory=item[
                        "memory"
                    ],
                    review=item[
                        "review"
                    ],
                )
            )

            if stored:
                stored_count += 1

        except Exception:
            continue

    return {
        "stored_count":
            stored_count
    }


def audit_memory_graph_node(
    state,
    config,
):

    if (
        state.get(
            "stored_count",
            0
        )
        == 0
    ):
        return {
            "audit_stats": {}
        }

    store = (
        config["configurable"]
        ["store"]
    )

    user_id = (
        config["configurable"]
        ["user_id"]
    )

    try:

        stats = (
            audit_memory_node(
                store=store,
                user_id=user_id,
            )
        )

        return {
            "audit_stats":
                stats
        }

    except Exception:

        return {
            "audit_stats": {}
        }

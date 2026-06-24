"""Delete user memory entries from the persistent store."""
def clear_user_memories(
    store,
    user_id
):

    """Clear user memories."""
    memories = store.search(
        ("memories", user_id),
        limit=1000
    )

    count = 0

    for memory in memories:

        store.delete(
            ("memories", user_id),
            memory.key
        )

        count += 1

    return count

import hashlib


def memory_cache_key(
    user_id,
    query,
):
    query_hash = hashlib.sha256(
        query.lower().strip().encode()
    ).hexdigest()

    return (
        f"memory:{user_id}:{query_hash}"
    )
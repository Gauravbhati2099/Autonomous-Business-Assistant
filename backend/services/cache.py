import redis
import json

redis_client = redis.Redis(
    host="127.0.0.1",
    port=6379,
    decode_responses=True
)

CACHE_TTL = 300


def get_cached_memories(cache_key):
    value = redis_client.get(cache_key)

    if not value:
        return None

    return json.loads(value)


def set_cached_memories(
    cache_key,
    payload,
):
    redis_client.setex(
        cache_key,
        CACHE_TTL,
        json.dumps(payload),
    )


def delete_user_memory_cache(
    user_id,
):
    pattern = f"memory:{user_id}:*"

    for key in redis_client.scan_iter(pattern):
        redis_client.delete(key)
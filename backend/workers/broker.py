"""
Dramatiq + Redis broker configuration.

Import this module before defining any actors.
"""

import os

import dramatiq

from dotenv import (
    load_dotenv,
)

from dramatiq.brokers.redis import (
    RedisBroker,
)


# =====================================================
# ENV
# =====================================================

load_dotenv()

REDIS_HOST = os.getenv(
    "REDIS_HOST",
    "127.0.0.1",
)

REDIS_PORT = int(
    os.getenv(
        "REDIS_PORT",
        "6379",
    )
)

REDIS_DB = int(
    os.getenv(
        "REDIS_DB",
        "0",
    )
)

REDIS_PASSWORD = os.getenv(
    "REDIS_PASSWORD"
)


# =====================================================
# BROKER
# =====================================================

broker = RedisBroker(
    host=REDIS_HOST,
    port=REDIS_PORT,
    db=REDIS_DB,
    password=REDIS_PASSWORD,
)

dramatiq.set_broker(
    broker
)


# =====================================================
# STARTUP LOG
# =====================================================

print(
    "[DRAMATIQ] Broker initialized"
)

print(
    f"[DRAMATIQ] "
    f"redis://{REDIS_HOST}:{REDIS_PORT}/{REDIS_DB}"
)
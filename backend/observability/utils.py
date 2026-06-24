"""Utility helpers for instrumentation, timing, and observability-related helpers."""
import time
import logging

logging.getLogger("httpx").setLevel(
    logging.WARNING
)

logging.getLogger("httpcore").setLevel(
    logging.WARNING
)

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(message)s"
)


def log_time(
    name: str,
    start: float
):
    """Log the elapsed time for a named operation."""
    duration = (
        time.perf_counter()
        - start
    ) * 1000

    logging.info(
        f"{name}: {duration:.2f} ms"
    )

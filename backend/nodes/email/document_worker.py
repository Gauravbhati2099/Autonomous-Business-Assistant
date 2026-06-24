"""Background document worker."""

from datetime import datetime,UTC

import time
import traceback

from observability.telemetry import (
    get_tracer,
)


tracer = get_tracer(
    __name__
)

POLL_INTERVAL_SECONDS = 5


def claim_next_request(
    collection,
):
    """
    Atomically claim the next queued request.
    """

    request = (
        collection.find_one_and_update(
            {
                "status":
                    "queued"
            },
            {
                "$set": {
                    "status":
                        "processing",

                    "started_at":
                        datetime.now(UTC)
                }
            },            sort=[
                (
                    "created_at",
                    1
                )
            ],
            return_document=True,
        )
    )

    return request


def mark_completed(
    collection,
    request_id,
):
    """
    Mark request completed.
    """

    collection.update_one(
        {
            "request_id":
                request_id
        },
        {
            "$set": {
                "status":
                    "completed",

                "completed_at":
                    datetime.now(UTC),

                "error":
                    None
            }
        }
    )


def mark_failed(
    collection,
    request_id,
    error,
):
    """
    Mark request failed.
    """

    collection.update_one(
        {
            "request_id":
                request_id
        },
        {
            "$set": {
                "status":
                    "failed",

                "completed_at":
                    datetime.now(UTC),

                "error":
                    str(error)
            }
        }
    )


def process_request(
    request,
):
    """
    Placeholder.

    Actual document generation
    comes next.
    """

    print(
        "\nPROCESSING REQUEST"
    )

    print(
        request.get(
            "request_id"
        )
    )

    print(
        request
    )

    time.sleep(2)


def worker_loop(
    collection,
):
    """
    Main worker loop.
    """

    print(
        "\nDOCUMENT WORKER STARTED"
    )

    while True:

        try:

            request = (
                claim_next_request(
                    collection
                )
            )

            if not request:

                time.sleep(
                    POLL_INTERVAL_SECONDS
                )

                continue

            request_id = (
                request[
                    "request_id"
                ]
            )

            print(
                f"\n[WORKER] "
                f"claimed "
                f"{request_id}"
            )

            process_request(
                request
            )

            mark_completed(
                collection,
                request_id,
            )

            print(
                f"[WORKER] "
                f"completed "
                f"{request_id}"
            )

        except Exception as e:

            traceback.print_exc()

            try:

                if (
                    "request"
                    in locals()
                    and request
                ):

                    mark_failed(
                        collection,
                        request[
                            "request_id"
                        ],
                        e,
                    )

            except Exception:

                traceback.print_exc()

            time.sleep(5)
"""
Dramatiq document worker.

Consumes document jobs from Redis and
uses Mongo as the source of truth.
"""

from datetime import (
    datetime,
)

import traceback

import dramatiq

from .broker import (
    broker
)
from database.mongo import document_requests_collection
from database.mongo import document_requests_collection as DOCUMENT_REQUESTS_COLLECTION 

# =====================================================

MAX_RETRIES = 3


@dramatiq.actor(
    max_retries=MAX_RETRIES,
)
def process_document_request(
    request_id: str,
):
    """Process a document request."""

    print(
        f"\n[WORKER] "
        f"starting {request_id}"
    )

    request = (
        document_requests_collection.find_one(
            {
                "request_id":
                    request_id
            }
        )
    )

    # ---------------------------------
    # Missing Request
    # ---------------------------------

    if not request:

        print(
            f"[WORKER] "
            f"missing request "
            f"{request_id}"
        )

        return

    status = request.get(
        "status"
    )

    # ---------------------------------
    # Idempotency
    # ---------------------------------

    if status == "completed":

        print(
            f"[WORKER] "
            f"already completed "
            f"{request_id}"
        )

        return

    if status == "processing":

        print(
            f"[WORKER] "
            f"already processing "
            f"{request_id}"
        )

        return

    payload = (
        request.get(
            "payload",
            {},
        )
    )

    query = payload.get(
        "query",
        ""
    )

    # ---------------------------------
    # Validation
    # ---------------------------------

    if not query:

        document_requests_collection.update_one(
            {
                "request_id":
                    request_id
            },
            {
                "$set": {
                    "status":
                        "failed",

                    "error":
                        "Missing query",

                    "completed_at":
                        datetime.utcnow(),
                }
            }
        )

        print(
            f"[WORKER] "
            f"invalid request "
            f"{request_id}"
        )

        return

    # ---------------------------------
    # Mark Processing
    # ---------------------------------

    document_requests_collection.update_one(
        {
            "request_id":
                request_id
        },
        {
            "$set": {
                "status":
                    "processing",

                "started_at":
                    datetime.utcnow(),
            }
        }
    )

    try:

        # =================================
        # DOCUMENT GENERATION
        # =================================

        print(
            f"[WORKER] "
            f"generating document "
            f"{request_id}"
        )

        #
        # TODO:
        #
        # Generate PDF
        # Generate DOCX
        # Send Email
        #
        # Replace this section later.
        #

        generated_file = (
            f"generated/"
            f"{request_id}.pdf"
        )

        # =================================
        # COMPLETE
        # =================================

        document_requests_collection.update_one(
            {
                "request_id":
                    request_id
            },
            {
                "$set": {

                    "status":
                        "completed",

                    "completed_at":
                        datetime.utcnow(),

                    "document_path":
                        generated_file,

                    "error":
                        None,
                }
            }
        )

        print(
            f"[WORKER] "
            f"completed "
            f"{request_id}"
        )

    except Exception as e:

        traceback.print_exc()

        attempts = (
            request.get(
                "attempts",
                0,
            )
            + 1
        )

        failed = (
            attempts
            >= MAX_RETRIES
        )

        DOCUMENT_REQUESTS_COLLECTION.update_one(
            {
                "request_id":
                    request_id
            },
            {
                "$set": {

                    "attempts":
                        attempts,

                    "error":
                        str(e),

                    "status":
                        (
                            "failed"
                            if failed
                            else "queued"
                        ),
                }
            }
        )

        print(
            f"[WORKER] "
            f"error "
            f"{request_id}"
        )

        raise

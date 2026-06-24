"""Request ID helper utilities for generating and propagating request trace identifiers."""


from datetime import datetime, UTC
import uuid


def generate_request_id():
    """Generates a compact unique document request identifier.
    The Document request id uses the data and time of the request and an unique part using
    uuid EX = DOC-2020612-fde12l
    """

    date_part = (
        datetime.now(UTC)
        .strftime("%Y%m%d")
    )

    unique_part = (
        uuid.uuid4()
        .hex[:6]
        .upper()
    )

    return (
        f"DOC-"
        f"{date_part}-"
        f"{unique_part}"
    )

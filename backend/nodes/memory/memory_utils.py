"""Memory utility helpers for normalizing, keying, and reviewing memory content."""
import time
import re

from models.memory_models import memory_reviewer
from observability.telemetry import get_tracer
from utils.prompt_loader import load_prompt
tracer =  get_tracer(__name__)

QUERY_PREFIXES = [
    "/",
    "show",
    "find",
    "search",
    "status",
    "what",
    "where",
    "when",
]


   


def is_query_memory(text):
    """Return `True` when the text looks like a query or command."""
    lowered = text.lower().strip()

    return any(
        lowered.startswith(prefix)
        for prefix in QUERY_PREFIXES
    )




def normalize_memory_key_part(
    value
):

    """Normalize a key segment into a safe lowercase identifier."""
    value = (
        value
        or "unknown"
    ).lower()

    value = re.sub(
        r"[^a-z0-9]+",
        "_",
        value
    ).strip("_")

    return value or "unknown"


def memory_subject(
    content
):

    """Extract a short subject string for stable key generation."""
    if ":" in content:

        return content.split(
            ":",
            1
        )[0]

    lowered = content.lower()

    prefixes = [
        "name is",
        "name",
        "location is",
        "location",
        "occupation is",
        "occupation",
        "works as",
        "prefers",
        "likes",
        "dislikes",
        "favorite",
        "building",
        "working on",
    ]

    for prefix in prefixes:

        if lowered.startswith(prefix):

            return prefix

    return " ".join(
        content.split()[:4]
    )


def stable_memory_key_from_values(
    memory,
    memory_type,
    scope
):

    """Build a stable memory key from the supplied memory fields."""
    scope = normalize_memory_key_part(
        scope or "user"
    )

    memory_type = normalize_memory_key_part(
        memory_type or "unknown"
    )

    subject = normalize_memory_key_part(
        memory_subject(
            memory or ""
        )
    )

    if memory_type in {
        "identity",
        "assistant_identity"
    }:

        return (
            f"{scope}:"
            f"{memory_type}:"
            f"{subject}"
        )

    return None


def stable_memory_key(
    memory
):

    """Compute a stable memory identifier from an object-like memory record."""
    return stable_memory_key_from_values(
        memory_content(memory),
        getattr(
            memory,
            "memory_type",
            None
        ),
        getattr(
            memory,
            "scope",
            None
        )
    )


def memory_content(
    memory
):

    """Extract the text payload from a memory object or dictionary."""
    return (
        getattr(
            memory,
            "content",
            None
        )
        or getattr(
            memory,
            "memory",
            None
        )
        or ""
    )


def normalize_memory_content(
    content
):

    """Canonicalize memory text by normalizing whitespace and punctuation."""
    content = (
        content
        or ""
    ).lower()

    content = re.sub(
        r"\s+",
        " ",
        content
    ).strip()

    return content.strip(
        ".!?,;:\"'` "
    )


def now_iso():
    """Return the current UTC timestamp in ISO 8601 format."""
    return time.strftime(
        "%Y-%m-%dT%H:%M:%SZ",
        time.gmtime()
    )


def review_memory(memory):
    """Ask the memory reviewer whether a candidate should be stored."""
    prompt = load_prompt("memory_review.txt").format(memory=memory)

    return memory_reviewer.invoke(
        prompt
    )


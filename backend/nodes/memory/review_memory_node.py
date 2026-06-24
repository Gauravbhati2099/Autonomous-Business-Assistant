"""Memory review node."""

from models.memory_models import (
    MemoryReview,
    memory_reviewer,
)


VALID_CATEGORIES = {
    "identity",
    "preference",
    "project",
    "project_context",
    "goal",
    "fact",
}


TRIVIAL_MEMORIES = {
    "hi",
    "hello",
    "hey",
    "ok",
    "okay",
    "thanks",
    "thank you",
    "yes",
    "no",
    "cool",
    "great",
}


def review_memory_node(
    memory: dict,
) -> MemoryReview:

    content = (
        memory.get(
            "content",
            ""
        )
        .strip()
    )

    category = (
        memory.get(
            "category",
            ""
        )
        .strip()
    )

    scope = (
        memory.get(
            "scope",
            "user"
        )
        .strip()
    )

    normalized = (
        content.lower()
        .strip()
    )

    # ---------------------------------
    # Empty memory
    # ---------------------------------

    if not normalized:

        return MemoryReview(
            should_store=False,
            importance=1,
            confidence=1.0,
            reason="Empty memory"
        )

    # ---------------------------------
    # Very short memory
    # ---------------------------------

    if len(normalized) < 10:

        return MemoryReview(
            should_store=False,
            importance=1,
            confidence=1.0,
            reason="Memory too short"
        )

    # ---------------------------------
    # Trivial content
    # ---------------------------------

    if normalized in TRIVIAL_MEMORIES:

        return MemoryReview(
            should_store=False,
            importance=1,
            confidence=1.0,
            reason="Trivial content"
        )

    # ---------------------------------
    # Commands
    # ---------------------------------

    if (
        normalized.startswith("/")
        or normalized.startswith("!")
        or normalized.startswith("#")
    ):

        return MemoryReview(
            should_store=False,
            importance=1,
            confidence=1.0,
            reason="Command"
        )

    # ---------------------------------
    # Category validation
    # ---------------------------------

    if category not in VALID_CATEGORIES:

        return MemoryReview(
            should_store=False,
            importance=1,
            confidence=1.0,
            reason="Invalid category"
        )

    # ---------------------------------
    # LLM Review
    # ---------------------------------

    prompt = f"""
You are a memory reviewer.

Your job is to determine whether
a memory should be stored for
future conversations.

Store memories ONLY if they are:

- durable
- useful in future conversations
- likely relevant again
- personal preferences
- long-term projects
- long-term goals
- important identity information

Do NOT store:

- greetings
- temporary tasks
- one-time requests
- status checks
- searches
- commands
- acknowledgements
- assistant responses
- information unlikely to matter later

If the memory is:

- a greeting
- a command
- a search query
- a temporary request
- a status request
- less than 10 words and not clearly durable

then:

should_store=false

Scoring:

importance:
1-10

confidence:
0.0-1.0

Guidelines:

importance:

1-3:
trivial

4-6:
possibly useful

7-8:
important

9-10:
very important

confidence:

0.0:
very uncertain

1.0:
completely certain

Memory:

content:
{content}

category:
{category}

scope:
{scope}

Return:

should_store
importance
confidence
reason
"""

    try:

        review = (
            memory_reviewer.invoke(
                prompt
            )
        )

    except Exception:

        return MemoryReview(
            should_store=False,
            importance=1,
            confidence=0.0,
            reason="Reviewer failed"
        )

    # ---------------------------------
    # Clamp values
    # ---------------------------------

    review.importance = max(
        1,
        min(
            10,
            review.importance
        )
    )

    review.confidence = max(
        0.0,
        min(
            1.0,
            review.confidence
        )
    )

    return review

"""Chat node logic for processing conversation input and generating responses."""
import time

from langchain_core.messages import (
    AIMessage,
    SystemMessage
)

from opentelemetry.trace import (
    Status,
    StatusCode
)

from observability.telemetry import get_tracer
from models.memory_models import llm
from utils.prompt_loader import load_prompt

from dotenv import (
    find_dotenv,
    load_dotenv
)

import os

load_dotenv(
    find_dotenv(usecwd=True),
    override=True
)

OLLAMA_MODEL = os.getenv(
    "OLLAMA_MODEL"
)


tracer = get_tracer(
    __name__
)



def build_memory_context(
    memories,
):
    """
    Format memories for prompt injection.
    """

    sections = {
        "identity": [],
        "preference": [],
        "project": [],
        "goal": [],
    }

    seen = set()

    for memory in memories:

        content = memory.get(
            "content",
            ""
        )

        importance = memory.get(
            "importance",
            0,
        )

        category = memory.get(
            "category",
            "fact",
        )

        if not content:
            continue

        if importance < 7:
            continue

        normalized = (
            " ".join(
                content.lower().split()
            )
        )

        if normalized in seen:
            continue

        seen.add(
            normalized
        )

        if category in sections:

            sections[
                category
            ].append(
                content
            )

    lines = []

    if sections["identity"]:

        lines.append(
            "Identity:"
        )

        for item in sections[
            "identity"
        ]:

            lines.append(
                f"- {item}"
            )

        lines.append("")

    if sections["preference"]:

        lines.append(
            "Preferences:"
        )

        for item in sections[
            "preference"
        ]:

            lines.append(
                f"- {item}"
            )

        lines.append("")

    if sections["project"]:

        lines.append(
            "Projects:"
        )

        for item in sections[
            "project"
        ]:

            lines.append(
                f"- {item}"
            )

        lines.append("")

    if sections["goal"]:

        lines.append(
            "Goals:"
        )

        for item in sections[
            "goal"
        ]:

            lines.append(
                f"- {item}"
            )

        lines.append("")

    if not lines:

        return "(none)"

    return "\n".join(
        lines
    ).strip()




def generate_chat_response(state):

    """Chat node."""
    with tracer.start_as_current_span(
        "generate_chat_response"
    ) as span:
        start = time.perf_counter()

        try:

            memories = state.get(
                "memories",
                {
                    "count": 0,
                    "memories": []
                }
            )

            memory_count = memories.get(
                "count",
                0
            )

            span.set_attribute(
                "memory.count",
                memory_count
            )

            span.set_attribute(
                "state.message.count",
                len(
                    state.get(
                        "messages",
                        []
                    )
                )
            )

            # ---------------------------------
            # Build memory context
            # ---------------------------------

            memory_context = (
                build_memory_context(
                    memories.get(
                        "memories",
                        []
                    )
                )
            )

            span.set_attribute(
                "memory_context.chars",
                len(memory_context)
            )

            # ---------------------------------
            # System Prompt
            # ---------------------------------

            system_prompt = load_prompt("chat_system.txt").format(
                memory_context=memory_context
            )

            history = [
                    message
                    for message in state[
                        "messages"
                    ]
                    if not isinstance(
                        message,
                        SystemMessage
                    )
            ][-4:]

            
            messages = [
                SystemMessage(
                    content=system_prompt
                ),
                *history
            ]

            # ---------------------------------
            # Prompt Metrics
            # ---------------------------------

            prompt_chars = sum(
                len(
                    getattr(
                        m,
                        "content",
                        ""
                    )
                )
                for m in messages
            )

            span.set_attribute(
                "prompt.chars",
                prompt_chars
            )

            span.set_attribute(
                "history.count",
                len(history)
            )

            print(
                f"PROMPT_CHARS={prompt_chars}"
            )

            print(
                f"HISTORY_COUNT={len(history)}"
            )

            print(
                f"MEMORY_COUNT={memory_count}"
            )

            span.add_event(
                "llm_start"
            )

            # ---------------------------------
            # LLM
            # ---------------------------------

            with tracer.start_as_current_span(
                "llm_invoke"
            ) as llm_span:

                llm_start = (
                    time.perf_counter()
                )

                print("\n" + "=" * 80)
                print("FINAL PROMPT")
                print("=" * 80)

                for i, msg in enumerate(messages):
                    print(f"\n[{i}] {msg.__class__.__name__}")
                    print(msg.content)

                print("\n" + "=" * 80)

                response = llm.invoke(
                    messages
                )

                llm_duration_ms = (
                    time.perf_counter()
                    - llm_start
                ) * 1000

                response_chars = len(
                    response.content
                )

                response_words = len(
                    response.content.split()
                )

                llm_span.set_attribute(
                    "duration.ms",
                    round(
                        llm_duration_ms,
                        2
                    )
                )

                llm_span.set_attribute(
                    "provider",
                    "ollama"
                )

                llm_span.set_attribute(
                    "model",
                    OLLAMA_MODEL
                )

                llm_span.set_attribute(
                    "prompt.chars",
                    prompt_chars
                )

                llm_span.set_attribute(
                    "response.chars",
                    response_chars
                )

                llm_span.set_attribute(
                    "response.words",
                    response_words
                )

                llm_span.add_event(
                    "response_received"
                )

                print(
                    f"LLM_MS={llm_duration_ms:.2f}"
                )

                print(
                    f"RESPONSE_CHARS={response_chars}"
                )

                print(
                    f"RESPONSE_WORDS={response_words}"
                )

            # ---------------------------------
            # Final Metrics
            # ---------------------------------

            total_duration_ms = (
                time.perf_counter()
                - start
            ) * 1000

            span.set_attribute(
                "duration.ms",
                round(
                    total_duration_ms,
                    2
                )
            )

            span.add_event(
                "chat_completed"
            )

            return {
                "messages": [
                    AIMessage(
                        content=response.content
                    )
                ]
            }

        except Exception as e:

            span.record_exception(
                e
            )

            span.set_status(
                Status(
                    StatusCode.ERROR,
                    str(e)
                )
            )

            raise


def chat_node(state):
    """Compatibility alias for the old chat node name."""
    return generate_chat_response(state)

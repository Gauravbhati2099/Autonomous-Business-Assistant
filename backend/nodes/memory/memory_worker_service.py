"""Background worker logic that updates persistent memory from recent chat messages."""

import threading
import traceback

from langchain_core.messages import HumanMessage

from observability.telemetry import get_tracer
from nodes.memory.memory_extraction import extract_candidate_memories
from nodes.memory.review_memory_node import review_memory_node
from nodes.memory.store_memory import store_memory_node
from nodes.memory.audit_memory_node import audit_memory_node


ASSISTANT_PREFIXES = (
    "i'm sorry",
    "i am sorry",
    "as an ai",
    "as a helpful assistant",
    "how can i assist",
    "how may i assist",
)


def run_memory_worker(user_id, recent_messages, store):
    """Run memory ingestion logic in a background thread."""
    tracer = get_tracer(__name__)

    try:
        with tracer.start_as_current_span("memory.worker") as span:
            span.set_attribute("app.user_id", user_id)

            if isinstance(recent_messages, str):
                recent_messages = [recent_messages]

            filtered_messages = []
            for message in recent_messages:
                if not isinstance(message, str):
                    continue
                content = message.strip()
                if not content:
                    continue
                lowered = content.lower()
                if any(lowered.startswith(prefix) for prefix in ASSISTANT_PREFIXES):
                    continue
                filtered_messages.append(content)

            if not filtered_messages:
                print("[MEMORY] no valid user messages")
                return

            span.set_attribute("app.message_count", len(filtered_messages))
            state = {"messages": [HumanMessage(content=message) for message in filtered_messages]}
            config = {"configurable": {"user_id": user_id}}

            print("\n[MEMORY INPUT]")
            for message in state["messages"]:
                print(f"- {message.content}")

            try:
                candidate_memories = extract_candidate_memories(state)
            except Exception:
                traceback.print_exc()
                candidate_memories = []

            print(f"[MEMORY] candidates={len(candidate_memories)}")
            for memory in candidate_memories:
                print(f"[MEMORY] candidate={memory}")

            span.set_attribute("memory.candidates", len(candidate_memories))

            stored_count = 0
            for memory in candidate_memories:
                try:
                    review = review_memory_node(memory)
                except Exception:
                    traceback.print_exc()
                    continue

                try:
                    stored = store_memory_node(store=store, user_id=user_id, memory=memory, review=review)
                except Exception:
                    traceback.print_exc()
                    continue

                if stored:
                    stored_count += 1

            print(f"[MEMORY] stored={stored_count}")
            span.set_attribute("memory.stored", stored_count)

            if stored_count > 0:
                try:
                    audit_stats = audit_memory_node(store=store, user_id=user_id)
                    print(f"[MEMORY] audit={audit_stats}")
                    span.set_attribute("memory.audit.expired_deleted", audit_stats.get("expired_deleted", 0))
                    span.set_attribute("memory.audit.stale_deleted", audit_stats.get("stale_deleted", 0))
                    span.set_attribute("memory.audit.duplicates_deleted", audit_stats.get("duplicates_deleted", 0))
                    span.set_attribute("memory.audit.conflicts_resolved", audit_stats.get("conflicts_resolved", 0))
                    span.set_attribute("memory.audit.evicted", audit_stats.get("evicted", 0))
                except Exception:
                    traceback.print_exc()
    except Exception:
        traceback.print_exc()

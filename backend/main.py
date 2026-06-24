"""Interactive CLI for testing chat interactions and memory operations."""
import os
import uuid
import time

from dotenv import load_dotenv

from langchain_core.messages import (
    HumanMessage
)

from langgraph.store.postgres import (
    PostgresStore
)

from langgraph.checkpoint.postgres import (
    PostgresSaver
)

from models.memory_models import embeddings
from graph import build_graph
from nodes.memory.memory_worker import start_memory_worker
from nodes.memory.delete_memory import clear_user_memories
from observability.utils import log_time


# =====================================================
# ENV
# =====================================================

load_dotenv()

DATABASE_URL = os.getenv(
    "DATABASE_URL"
)


HELP_TEXT = """
Commands
========

Conversation
------------
/new
/show
/exit

Skills
------
/find <query>       Query MongoDB

Memory
------
/memories
/profile
/assistant
/search <query>
/stats
/clear

Debug
-----
/help
"""

# =====================================================
# APP
# =====================================================

with (
    PostgresStore.from_conn_string(
        DATABASE_URL,
        index={
            "embed": embeddings,
            "dims": 384
        }
    ) as store,

    PostgresSaver.from_conn_string(
        DATABASE_URL
    ) as checkpointer
):

    store.setup()
    checkpointer.setup()

    graph = build_graph(
        store,
        checkpointer
    )

    user_id = input("User ID: ").strip()

    conversation_id = input(
        "Conversation ID (blank=new): "
    ).strip()

    if not conversation_id:
        conversation_id = str(uuid.uuid4())

    print(f"Conversation: {conversation_id}")
    while True:

        text = input(
            "You: "
        ).strip()

        # =================================================
        # CLEAR MEMORY
        # =================================================

        if text.lower() == "/clear":

            deleted = clear_user_memories(
                store,
                user_id
            )

            print(
                f"\nDeleted {deleted} memories"
            )

            continue


        if text.lower() == "/stats":
            memories = store.search(
                ("memories", user_id),
                limit=1000
            )

            total = len(memories)

            user_count = sum(
                1
                for m in memories
                if m.value.get("scope")
                == "user"
            )

            assistant_count = sum(
                1
                for m in memories
                if m.value.get("scope")
                == "assistant"
            )

            print("\nSTATS")

            print(
                f"Total memories: {total}"
            )

            print(
                f"User memories: {user_count}"
            )

            print(
                f"Assistant memories: "
                f"{assistant_count}"
            )

            continue

        if text.lower() == "/help":
            print(HELP_TEXT)
            continue

        if text.lower() == "/show":
            print(
                f"\nUser ID: {user_id}"
            )

            print(
                f"Conversation: {conversation_id}"
            )

            continue

        if text.lower() == "/memories":
            memories = store.search(
                ("memories", user_id),
                limit=100
            )

            print("\nMEMORIES")

            for i, memory in enumerate(
                memories,
                start=1
            ):

                value = memory.value

                print(
                    f"{i}. "
                    f"[{value.get('scope', 'unknown')}] "
                    f"{value.get('content', '')}"
                )

            continue

        if text.lower() == "/profile":
            memories = store.search(
                ("memories", user_id),
                limit=100
            )

            print("\nUSER PROFILE")

            for memory in memories:

                value = memory.value

                if value.get("scope") == "user":

                    print(
                        f"- {value.get('content')}"
                    )

            continue

        if text.lower() == "/assistant":
            memories = store.search(
                ("memories", user_id),
                limit=100
            )

            print("\nASSISTANT PROFILE")

            for memory in memories:

                value = memory.value

                if value.get("scope") == "assistant":

                    print(
                        f"- {value.get('content')}"
                    )

            continue

        if text.lower() == "/new":

            conversation_id = str(
                uuid.uuid4()
            )

            print(
                f"New conversation: "
                f"{conversation_id}"
            )

            continue

        if text.lower().startswith(
            "/search "
        ):

            query = text[
                len("/search "):
            ].strip()

            results = store.search(
                ("memories", user_id),
                query=query,
                limit=10
            )

            print(
                f"\nSEARCH RESULTS: {query}"
            )

            for i, memory in enumerate(
                results,
                start=1
            ):

                value = memory.value

                print(
                    f"{i}. "
                    f"[{value.get('scope')}] "
                    f"{value.get('content')}"
                )

            continue


        if text == "/exit":
            break

        # =================================================
        # CHAT
        # =================================================

        request_start = (
            time.perf_counter()
        )

        result = graph.invoke(
            {
                "messages": [
                    HumanMessage(
                        content=text
                    )
                ]
            },
            config={
                "configurable": {
                    "user_id": user_id,
                    "thread_id": (
                        f"{user_id}:{conversation_id}"
                    )
                }
            }
        )

        log_time(
            "TOTAL_REQUEST",
            request_start
        )

        print(
            "\nAssistant:",
            result["messages"][-1].content
        )



        # =================================================
        # BACKGROUND MEMORY
        # =================================================

        start_memory_worker(
            user_id=user_id,
            recent_messages=[text],
            store=store
        )

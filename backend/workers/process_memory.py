from database.store_factory import create_store
from nodes.memory.memory_worker import run_memory_worker
import dramatiq

@dramatiq.actor
def process_memory(
    user_id,
    message,
):
    print("=" * 80)
    print("MEMORY WORKER CALLED")
    print(user_id)
    print(message)

    with create_store() as store:

        run_memory_worker(
            user_id=user_id,
            recent_messages=[message],
            store=store,
        )

    print("MEMORY WORKER FINISHED")
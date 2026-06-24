from contextlib import contextmanager

from langgraph.store.postgres import PostgresStore

from models.memory_models import embeddings
import os
from dotenv import load_dotenv
from models.memory_models import embeddings

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")


@contextmanager
def create_store():
    with PostgresStore.from_conn_string(
        DATABASE_URL,
        index={
            "embed": embeddings,
            "dims": 384,
        },
    ) as store:
        store.setup()
        yield store
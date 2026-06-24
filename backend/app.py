"""FastAPI application entrypoint for the persistent chat backend."""

import logging
import os
from contextlib import asynccontextmanager

from dotenv import load_dotenv
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from langgraph.checkpoint.postgres import PostgresSaver
from langgraph.store.postgres import PostgresStore
from slowapi import Limiter
from slowapi.errors import RateLimitExceeded
from slowapi.util import get_remote_address

from app_support import add_log, create_log_buffer
from database.mongo import (
    catalog_collection,
    document_requests_collection,
    get_catalog_cache,
    get_document_requests_url,
)
from graph import build_graph
from memory_graph import build_memory_graph
from models.memory_models import embeddings
from observability.telemetry import get_tracer, instrument_fastapi
from utils.graph_utils import save_graph
from routes.chat import router as chat_router
from routes.conversations import router as conversations_router
from routes.health import router as health_router

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")

logger = logging.getLogger("persistent_chat.api")
tracer = get_tracer(__name__)
limiter = Limiter(key_func=get_remote_address)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Initialize persistence, graphs, and cached app state."""
    with (
        PostgresStore.from_conn_string(
            DATABASE_URL,
            index={"embed": embeddings, "dims": 384},
        ) as store,
        PostgresSaver.from_conn_string(DATABASE_URL) as checkpointer,
    ):
        store.setup()
        checkpointer.setup()

        graph = build_graph(store, checkpointer)
        save_graph(graph, "main_graph")

        memory_graph = build_memory_graph()
        save_graph(memory_graph, "memory_graph")

        app.state.store = store
        app.state.graph = graph
        app.state.catalog_collection = catalog_collection
        app.state.catalog_cache = get_catalog_cache()
        app.state.document_requests = document_requests_collection
        app.state.document_requests_url = get_document_requests_url()
        app.state.database_url = DATABASE_URL

        print("\nAPI Ready")
        yield


app = FastAPI(title="Persistent Chat API", lifespan=lifespan)
instrument_fastapi(app)

app.state.limiter = limiter
app.state.logs = create_log_buffer()

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "https://presistant-chat-v2.vercel.app",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health_router)
app.include_router(conversations_router)
app.include_router(chat_router)


@app.middleware("http")
async def request_logger(request: Request, call_next):
    """Record request timing and response status for every HTTP call."""
    import time

    start = time.perf_counter()

    try:
        response = await call_next(request)
        elapsed_ms = round((time.perf_counter() - start) * 1000, 2)
        add_log(
            request.app,
            "info",
            "request",
            method=request.method,
            path=request.url.path,
            status=response.status_code,
            elapsed_ms=elapsed_ms,
        )
        return response
    except Exception as exc:
        elapsed_ms = round((time.perf_counter() - start) * 1000, 2)
        add_log(
            request.app,
            "error",
            "request failed",
            method=request.method,
            path=request.url.path,
            elapsed_ms=elapsed_ms,
            detail=str(exc),
        )
        raise


@app.exception_handler(RateLimitExceeded)
async def rate_limit_handler(request, exc):
    """Return the standard payload when rate limiting blocks a request."""
    return JSONResponse(status_code=429, content={"detail": "Rate limit exceeded"})

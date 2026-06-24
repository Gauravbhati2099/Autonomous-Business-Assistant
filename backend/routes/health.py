"""Health and debug routes for the FastAPI application."""

from urllib.error import URLError
from urllib.request import urlopen

from fastapi import Request, APIRouter
from fastapi.responses import JSONResponse


router = APIRouter()


@router.get("/")
def root():
    return {"name": "Persistent Chat API", "status": "online"}


@router.get("/cors-test")
def cors_test():
    return {"ok": True}


@router.get("/health")
def health():
    return {"status": "ok", "api": "online"}


@router.get("/debug/status")
def debug_status(request: Request):
    services = {
        "api": {"running": True, "detail": "FastAPI process is responding"},
        "graph": {"running": hasattr(request.app.state, "graph"), "detail": "LangGraph compiled"},
        "store": {"running": hasattr(request.app.state, "store"), "detail": "Postgres store attached"},
        "database_url": {"running": bool(request.app.state.database_url), "detail": "DATABASE_URL configured" if request.app.state.database_url else "DATABASE_URL missing"},
        "ollama": {"running": False, "detail": "Ollama tag endpoint not checked"},
    }

    try:
        with urlopen("http://127.0.0.1:11434/api/tags", timeout=0.75) as response:
            services["ollama"] = {"running": response.status == 200, "detail": "Ollama is responding"}
    except URLError as exc:
        services["ollama"] = {"running": False, "detail": str(exc)}
    except Exception as exc:
        services["ollama"] = {"running": False, "detail": str(exc)}

    running = sum(1 for service in services.values() if service["running"])
    return {"status": "ok" if running == len(services) else "partial", "running": running, "total": len(services), "services": services}


@router.get("/debug/logs")
def debug_logs(request: Request):
    return {"logs": list(request.app.state.logs)}


@router.get("/debug/store")
def debug_store(request: Request):
    store = request.app.state.store

    conversations = store.search(
        ("conversations",),
        limit=100000,
    )

    messages = store.search(
        ("messages",),
        limit=100000,
    )

    memories = store.search(
        ("memories",),
        limit=100000,
    )

    return {
        "conversation_count": len(conversations),
        "message_count": len(messages),
        "memory_count": len(memories),
    }

@router.delete("/debug/wipe-all")
def wipe_all(request: Request):
    store = request.app.state.store

    deleted = {
        "conversations": 0,
        "messages": 0,
        "memories": 0,
    }

    # Delete conversations
    for item in store.search(("conversations",), limit=100000):
        store.delete(item.namespace, item.key)
        deleted["conversations"] += 1

    # Delete messages
    for item in store.search(("messages",), limit=100000):
        store.delete(item.namespace, item.key)
        deleted["messages"] += 1

    # Delete memories
    for item in store.search(("memories",), limit=100000):
        store.delete(item.namespace, item.key)
        deleted["memories"] += 1

    return {
        "success": True,
        "deleted": deleted,
    }
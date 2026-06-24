"""MongoDB schema helpers used for validating and transforming query payloads."""
from __future__ import annotations

from collections import Counter
from datetime import datetime
from typing import Any

from bson import ObjectId
from pymongo.database import Database


SCALAR_TYPES = (str, int, float, bool, type(None), datetime, ObjectId)
LARGE_FIELD_MARKERS = (
    "html",
    "content",
    "body",
    "base64",
    "blob",
    "file",
    "image",
    "form",
)


def discover_schema(db: Database, sample_size: int = 25) -> dict[str, Any]:
    """Inspect every collection in a database without assuming names or fields."""
    schema: dict[str, Any] = {
        "database": db.name,
        "collections": {},
    }

    for name in db.list_collection_names():
        collection = db[name]
        sample = list(collection.find({}, limit=sample_size))
        indexes = list(collection.list_indexes())

        schema["collections"][name] = {
            "estimated_document_count": collection.estimated_document_count(),
            "fields": _infer_fields(sample),
            "indexes": [_serialize_index(index) for index in indexes],
        }

    return schema


def _infer_fields(documents: list[dict[str, Any]]) -> dict[str, Any]:
    """Infer fields."""
    fields: dict[str, dict[str, Any]] = {}

    for document in documents:
        _walk_document(document, fields)

    inferred: dict[str, Any] = {}
    for path, meta in sorted(fields.items()):
        inferred[path] = {
            "types": sorted(meta["types"]),
            "presence_in_sample": meta["count"],
            "examples": meta["examples"][:3],
        }
    return inferred


def _walk_document(value: Any, fields: dict[str, dict[str, Any]], prefix: str = "") -> None:
    """Walk document."""
    if isinstance(value, dict):
        for key, child in value.items():
            path = f"{prefix}.{key}" if prefix else key
            _record_field(path, child, fields)
            _walk_document(child, fields, path)
        return

    if isinstance(value, list):
        for child in value[:5]:
            _walk_document(child, fields, f"{prefix}[]")


def _record_field(path: str, value: Any, fields: dict[str, dict[str, Any]]) -> None:
    """Record field."""
    if path not in fields:
        fields[path] = {"types": set(), "count": 0, "examples": []}

    meta = fields[path]
    meta["types"].add(_type_name(value))
    meta["count"] += 1

    if _is_large_payload_field(path):
        return

    if len(meta["examples"]) < 3 and isinstance(value, SCALAR_TYPES):
        meta["examples"].append(_safe_example(value))
    elif len(meta["examples"]) < 3 and isinstance(value, list):
        meta["examples"].append(f"array[{len(value)}]")
    elif len(meta["examples"]) < 3 and isinstance(value, dict):
        meta["examples"].append("object")


def _type_name(value: Any) -> str:
    """Type name."""
    if isinstance(value, list):
        if not value:
            return "array"
        common = Counter(_type_name(item) for item in value).most_common(1)[0][0]
        return f"array<{common}>"
    if isinstance(value, ObjectId):
        return "objectId"
    if isinstance(value, datetime):
        return "date"
    if value is None:
        return "null"
    return type(value).__name__


def _safe_example(value: Any) -> Any:
    """Safe example."""
    if isinstance(value, ObjectId):
        return str(value)
    if isinstance(value, datetime):
        return value.isoformat()
    return value


def _serialize_index(index: dict[str, Any]) -> dict[str, Any]:
    """Serialize index."""
    return {
        "name": index.get("name"),
        "keys": list(index.get("key", {}).items()),
        "unique": bool(index.get("unique", False)),
    }


def _is_large_payload_field(path: str) -> bool:
    """Is large payload field."""
    normalized = path.lower()
    leaf = normalized.split(".")[-1].replace("[]", "")
    return (
        leaf.endswith("_json")
        or any(marker in leaf for marker in LARGE_FIELD_MARKERS)
    )

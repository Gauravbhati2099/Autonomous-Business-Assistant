"""Cache layer for MongoDB schema definitions and schema-related metadata."""
from __future__ import annotations

import json
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from pymongo.database import Database

from .schema import discover_schema


class SchemaCache:
    """Persistent JSON cache for database schema context."""

    def __init__(self, db: Database, cache_path: str | Path, sample_size: int = 25) -> None:
        """Init."""
        self.db = db
        self.cache_path = Path(cache_path)
        self.sample_size = sample_size
        self._memory_schema: dict[str, Any] | None = None

    def get_schema(self, refresh: bool = False) -> dict[str, Any]:
        """Retrieve the requested value or resource."""
        if not refresh and self._memory_schema is not None:
            return self._memory_schema

        if not refresh:
            cached = self._read_cache()
            if cached is not None:
                self._memory_schema = cached
                return cached

        schema = discover_schema(self.db, self.sample_size)
        schema["_cache"] = {
            "database": self.db.name,
            "sample_size": self.sample_size,
            "generated_at": datetime.now(timezone.utc).isoformat(),
            "source": "mongodb_schema_discovery",
        }
        self._write_cache(schema)
        self._memory_schema = schema
        return schema

    def refresh(self) -> dict[str, Any]:
        """Refresh."""
        return self.get_schema(refresh=True)

    def _read_cache(self) -> dict[str, Any] | None:
        """Read cache."""
        if not self.cache_path.exists():
            return None

        with self.cache_path.open("r", encoding="utf-8") as file:
            schema = json.load(file)

        if schema.get("database") != self.db.name:
            return None

        cache_meta = schema.get("_cache", {})
        if cache_meta.get("sample_size") != self.sample_size:
            return None

        return schema

    def _write_cache(self, schema: dict[str, Any]) -> None:
        """Write cache."""
        self.cache_path.parent.mkdir(parents=True, exist_ok=True)
        with self.cache_path.open("w", encoding="utf-8") as file:
            json.dump(schema, file, indent=2, default=str)

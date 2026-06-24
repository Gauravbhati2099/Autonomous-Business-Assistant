"""Safety checks for MongoDB requests to protect against dangerous query patterns."""
from __future__ import annotations

from typing import Any

from .planner import QueryPlan


FORBIDDEN_OPERATORS = {
    "$out",
    "$merge",
    "$function",
    "$accumulator",
    "$where",
}


def validate_plan(plan: QueryPlan, schema: dict[str, Any]) -> None:
    """Validate plan."""
    collections = schema.get("collections", {})
    if plan.collection not in collections:
        raise ValueError(f"Model selected unknown collection: {plan.collection}")

    if plan.operation not in {"find", "aggregate"}:
        raise ValueError(f"Unsupported operation: {plan.operation}")

    payload: Any
    if plan.operation == "aggregate":
        if not plan.pipeline:
            raise ValueError("Aggregate operation requires a pipeline")
        payload = plan.pipeline
    else:
        payload = {
            "filter": plan.filter,
            "projection": plan.projection,
            "sort": plan.sort,
        }

    forbidden = _find_forbidden(payload)
    if forbidden:
        raise ValueError(f"Unsafe MongoDB operator in generated query: {forbidden}")


def _find_forbidden(value: Any) -> str | None:
    """Find forbidden."""
    if isinstance(value, dict):
        for key, child in value.items():
            if key in FORBIDDEN_OPERATORS:
                return key
            found = _find_forbidden(child)
            if found:
                return found
    elif isinstance(value, list):
        for child in value:
            found = _find_forbidden(child)
            if found:
                return found
    return None

"""Create MongoDB planning state for queries in the backend graph."""
from __future__ import annotations

import json
from typing import Any

from pydantic import BaseModel, Field

from langchain_core.messages import (
    HumanMessage,
    SystemMessage,
)

from utils.prompt_loader import load_prompt


class QueryPlan(BaseModel):
    """Represents the QueryPlan abstraction used in backend state or processing."""

    collection: str = Field(description="MongoDB collection to query")
    operation: str = Field(description="Only 'find' or 'aggregate' are allowed")
    filter: dict[str, Any] = Field(default_factory=dict)
    projection: dict[str, Any] | None = None
    sort: list[tuple[str, int]] | None = None
    limit: int = Field(default=20, ge=1, le=200)
    pipeline: list[dict[str, Any]] | None = None
    answer_style: str = Field(default="concise")
    reasoning: str = Field(
        default="",
        description="Short explanation of why this query answers the request",
    )


SYSTEM_PROMPT = load_prompt("mongo_planner.txt")

QUERY_PLAN_FORMAT =QUERY_PLAN_FORMAT = {
    "type": "object",
    "properties": {
        "collection": {
            "type": "string",
            "minLength": 1
        },

        "operation": {
            "type": "string",
            "enum": ["find", "aggregate"]
        },

        "filter": {
            "type": "object"
        },

        "projection": {
            "type": ["object", "null"]
        },

        "sort": {
            "type": ["array", "null"],
            "items": {
                "type": "array",
                "prefixItems": [
                    {"type": "string"},
                    {"type": "integer", "enum": [-1, 1]}
                ],
                "minItems": 2,
                "maxItems": 2
            }
        },

        "limit": {
            "type": "integer",
            "minimum": 20,
            "maximum": 200
        },

        "pipeline": {
            "type": ["array", "null"],
            "items": {
                "type": "object"
            }
        },

        "answer_style": {
            "type": "string",
            "enum": [
                "concise",
                "detailed",
                "summary"
            ]
        },

        "reasoning": {
            "type": "string",
            "maxLength": 300
        }
    },

    "required": [
        "collection",
        "operation",
        "filter",
        "limit",
        "reasoning"
    ]
}
class LLMQueryPlanner:
    """Represents the LLMQueryPlanner abstraction used in backend state or processing."""

    def __init__(self, llm) -> None:
        """Init."""
        self.llm = llm
        self.structured_llm = llm.with_structured_output(
            QueryPlan
        )

    def plan(
        self,
        question: str,
        schema: dict[str, Any],
        max_limit: int,
    ) -> QueryPlan:
        """Plan."""

        response = self.structured_llm.invoke(
            [
                SystemMessage(
                    content=SYSTEM_PROMPT
                ),
                HumanMessage(
                    content=_planning_payload(
                        question,
                        schema,
                        max_limit,
                    )
                ),
            ]
        )

        plan = response

        if plan.projection == {}:
            plan.projection = None

        if plan.sort == []:
            plan.sort = None

        if plan.pipeline == []:
            plan.pipeline = None

        if plan.pipeline:
            plan.pipeline = _normalize_pipeline(
                plan.pipeline
            )

        if plan.limit > max_limit:
            plan.limit = max_limit

        return plan

def _planning_payload(
    question: str,
    schema: dict[str, Any],
    max_limit: int,
) -> str:

    """Planning payload."""
    candidates = _rank_collections(
        question,
        schema
    )

    top_collections = [
        candidate["collection"]
        for candidate in candidates[:3]
    ]

    compact_schema = (
        _compact_schema_for_planning(
            schema,
            top_collections
        )
    )

    return json.dumps(
        {
            "task":
                "Create a read-only MongoDB query plan. "
                "Return the query plan object only.",

            "question":
                question,

            "schema":
                compact_schema,

            "collection_candidates":
                candidates[:5],

            "max_limit":
                max_limit,
        },
        default=str,
    )


def _compact_schema_for_planning(
    schema: dict[str, Any],
    collections: list[str] | None = None,
) -> dict[str, Any]:

    """Compact schema for planning."""
    compact: dict[str, Any] = {
        "database": schema.get(
            "database"
        ),
        "collections": {},
    }

    allowed = (
        set(collections)
        if collections
        else None
    )

    for (
        collection_name,
        collection_schema
    ) in schema.get(
        "collections",
        {}
    ).items():

        if (
            allowed is not None
            and collection_name not in allowed
        ):
            continue

        fields = collection_schema.get(
            "fields",
            {}
        )

        compact["collections"][
            collection_name
        ] = {
            "estimated_document_count":
                collection_schema.get(
                    "estimated_document_count"
                ),

            "fields": {
                field_name: {
                    "types":
                        field_schema.get(
                            "types",
                            []
                        ),

                    "presence_in_sample":
                        field_schema.get(
                            "presence_in_sample"
                        ),

                    "examples":
                        field_schema.get(
                            "examples",
                            []
                        )[:3],
                }

                for (
                    field_name,
                    field_schema
                ) in fields.items()
            },

            "indexes": [
                {
                    "name":
                        index.get(
                            "name"
                        ),

                    "keys":
                        index.get(
                            "keys",
                            []
                        ),

                    "unique":
                        index.get(
                            "unique",
                            False
                        ),
                }

                for index in collection_schema.get(
                    "indexes",
                    []
                )
            ],
        }

    return compact


def _rank_collections(question: str, schema: dict[str, Any]) -> list[dict[str, Any]]:
    """Rank collections."""
    terms = _terms(question)
    candidates: list[dict[str, Any]] = []

    for collection_name, collection_schema in schema.get("collections", {}).items():
        score = 0
        matched: list[str] = []
        searchable_parts = [collection_name]
        fields = collection_schema.get("fields", {})
        searchable_parts.extend(fields.keys())
        for field_schema in fields.values():
            searchable_parts.extend(str(example) for example in field_schema.get("examples", [])[:3])

        collection_label = collection_name.lower().replace("_", " ")
        haystack = " ".join(searchable_parts).lower().replace("_", " ")
        for term in terms:
            variants = _term_variants(term)
            if any(variant == collection_label for variant in variants):
                score += 4
                matched.append(term)
            elif any(variant in collection_label for variant in variants):
                score += 2
                matched.append(term)
            elif any(variant in haystack for variant in variants):
                score += 1
                matched.append(term)

        candidates.append(
            {
                "collection": collection_name,
                "score": score,
                "matched_terms": matched[:8],
                "field_count": len(fields),
            }
        )

    return sorted(candidates, key=lambda item: item["score"], reverse=True)


def _terms(text: str) -> list[str]:
    """Terms."""
    return [
        term
        for term in split_words(text.lower().replace("_", " "))
        if len(term) > 2 and term not in {"the", "and", "for", "with", "from", "show", "get", "give", "info"}
    ]


def _term_variants(term: str) -> set[str]:
    """Term variants."""
    variants = {term}
    if term.endswith("s") and len(term) > 3:
        variants.add(term[:-1])
    return variants


def split_words(text: str) -> list[str]:
    """Re split words."""
    return [part for part in __import__("re").split(r"[^a-z0-9]+", text) if part]



def _normalize_pipeline(pipeline: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Normalize pipeline."""
    normalized: list[dict[str, Any]] = []
    for stage in pipeline:
        if "$count" in stage and not stage["$count"]:
            normalized.append({"$count": "count"})
        else:
            normalized.append(stage)
    return normalized

class LLMAnswerWriter:
    """Represents the LLMAnswerWriter abstraction used in backend state or processing."""

    def __init__(self, llm) -> None:
        """Init."""
        self.llm = llm

    def answer(
        self,
        question: str,
        plan: QueryPlan,
        results: list[dict[str, Any]],
    ) -> str:
        """Answer."""
        try:
            response = self.llm.invoke(
                [
                    SystemMessage(
                        content=(
                            "Answer from the MongoDB query results only. "
                            "If the results are empty, say that clearly."
                        )
                    ),
                    HumanMessage(
                        content=json.dumps(
                            {
                                "question": question,
                                "query_plan": plan.model_dump(),
                                "results": _compact_results_for_answer(
                                    results,
                                    max_chars=4000,
                                ),
                                "result_count": len(results),
                            },
                            default=str,
                        )
                    ),
                ]
            )

            content = getattr(response, "content", "")

            if isinstance(content, str) and content.strip():
                return content

            return _fallback_answer(
                results,
                plan,
            )

        except Exception:
            return _fallback_answer(
                results,
                plan,
            )


def _compact_results_for_answer(results: list[dict[str, Any]], max_chars: int = 8000) -> list[dict[str, Any]]:
    """Compact results for answer."""
    compact: list[dict[str, Any]] = []
    used_chars = 0

    for result in results:
        compact_result = _compact_value(result)
        result_text = json.dumps(compact_result, default=str)
        if used_chars + len(result_text) > max_chars:
            break
        compact.append(compact_result)
        used_chars += len(result_text)

    return compact


def _compact_value(value: Any, max_string: int = 250, max_items: int = 5) -> Any:
    """Compact value."""
    if isinstance(value, str):
        return value if len(value) <= max_string else f"{value[:max_string]}..."

    if isinstance(value, list):
        return [_compact_value(item, max_string, max_items) for item in value[:max_items]]

    if isinstance(value, dict):
        return {
            key: _compact_value(child, max_string, max_items)
            for key, child in list(value.items())[:25]
        }

    return value


def _fallback_answer(results: list[dict[str, Any]], plan: QueryPlan) -> str:
    """Fallback answer."""
    if not results:
        return "No matching records were found."

    if len(results) == 1 and all(isinstance(value, int) for value in results[0].values()):
        key, value = next(iter(results[0].items()))
        return f"{key}: {value}"

    return f"Found {len(results)} matching record(s) in `{plan.collection}`."

"""MongoDB engine adapter logic for backend query execution."""
from __future__ import annotations

import json
import copy
import re
from typing import Any

from dotenv import find_dotenv, load_dotenv
from bson import ObjectId
from pymongo import MongoClient

from .planner import LLMAnswerWriter, LLMQueryPlanner, QueryPlan
from .safety import validate_plan
from .schema_cache import SchemaCache


class MongoAIQueryEngine:
    """Represents the MongoAIQueryEngine abstraction used in backend state or processing."""

    def __init__(
        self,
        mongodb_uri: str,
        llm,
        database: str | None = None,
        schema_sample_size: int = 25,
        schema_cache_path: str = ".cache/mongo_schema.json",
        result_limit: int = 50,
    ) -> None:
        """Init."""
        self.client = MongoClient(mongodb_uri)
        self.db = (
            self.client[database]
            if database
            else self.client.get_default_database()
        )

        self.schema_sample_size = schema_sample_size
        self.result_limit = result_limit

        self.schema_cache = SchemaCache(
            self.db,
            schema_cache_path,
            schema_sample_size,
        )

        self.planner = LLMQueryPlanner(llm)
        self.answer_writer = LLMAnswerWriter(llm)

    def ask(self, question: str) -> dict[str, Any]:
        """Ask."""
        schema = self.get_schema()

        plan = self.planner.plan(
            question,
            schema,
            self.result_limit,
        )

        print("QUERY PLAN:")
        print(plan.model_dump())

        plan = _retarget_plan_to_best_collection(
            question,
            plan,
            schema,
        )

        validate_plan(plan, schema)

        plan = _apply_essential_projection(
            plan,
            schema,
        )

        results = self.execute(plan)

        if not results:
            fallback_plans = _fallback_text_lookup_plans(
                plan,
                schema,
            )

            for fallback_plan in fallback_plans:
                fallback_results = self.execute(fallback_plan)

                if fallback_results:
                    plan = fallback_plan
                    results = fallback_results
                    break

        results = [
            _strip_large_payload_fields(document)
            for document in results
        ]

        print("MONGO RESULT COUNT:", len(results))

        answer = self.answer_writer.answer(
            question,
            plan,
            results,
        )

        return {
            "answer": answer,
            "plan": plan.model_dump(),
            "results": results,
        }

    def get_schema(self) -> dict[str, Any]:
        """Retrieve the requested value or resource."""
        return self.schema_cache.get_schema()

    def refresh_schema(self) -> dict[str, Any]:
        """Refresh schema."""
        return self.schema_cache.refresh()

    def execute(self, plan: QueryPlan) -> list[dict[str, Any]]:
        """Execute."""
        collection = self.db[plan.collection]

        if plan.operation == "aggregate":
            pipeline = list(plan.pipeline or [])

            if not _has_limit(pipeline):
                pipeline.append({"$limit": plan.limit})

            cursor = collection.aggregate(pipeline)

        else:
            cursor = collection.find(
                plan.filter,
                plan.projection,
            )

            if plan.sort:
                cursor = cursor.sort(plan.sort)

            cursor = cursor.limit(plan.limit)

        return [_json_safe(document) for document in cursor]

    def create_plan(self, question: str) -> QueryPlan:
        """Create a new resource or record."""
        schema = self.get_schema()

        plan = self.planner.plan(
            question,
            schema,
            self.result_limit,
        )

        plan = _retarget_plan_to_best_collection(
            question,
            plan,
            schema,
        )

        validate_plan(
            plan,
            schema,
        )

        plan = _apply_essential_projection(
            plan,
            schema,
        )

        return plan

    def execute_plan(
        self,
        question: str,
        plan: QueryPlan,
    ) -> dict[str, Any]:
        """Execute plan."""
        schema = self.get_schema()

        results = self.execute(plan)

        if not results:
            fallback_plans = _fallback_text_lookup_plans(
                plan,
                schema,
            )

            for fallback_plan in fallback_plans:
                fallback_results = self.execute(
                    fallback_plan
                )

                if fallback_results:
                    plan = fallback_plan
                    results = fallback_results
                    break

        results = [
            _strip_large_payload_fields(document)
            for document in results
        ]

        return {
            "answer": json.dumps(
                results,
                indent=2,
                default=str,
            ),
            "plan": plan.model_dump(),
            "results": results,
        }


def _has_limit(pipeline: list[dict[str, Any]]) -> bool:
    """Has limit."""
    return any("$limit" in stage for stage in pipeline)


def _json_safe(value: Any) -> Any:
    """Json safe."""
    if isinstance(value, ObjectId):
        return str(value)

    if isinstance(value, dict):
        return {
            key: _json_safe(child)
            for key, child in value.items()
        }

    if isinstance(value, list):
        return [
            _json_safe(child)
            for child in value
        ]

    return value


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


def _apply_essential_projection(
    plan: QueryPlan,
    schema: dict[str, Any],
) -> QueryPlan:
    """Apply essential projection."""
    excluded_fields = _large_payload_fields_for_collection(
        schema,
        plan.collection,
    )

    if not excluded_fields:
        return plan

    if plan.operation == "find":
        plan.projection = _merge_exclusion_projection(
            plan.projection,
            excluded_fields,
        )
        return plan

    pipeline = list(plan.pipeline or [])

    if pipeline:
        pipeline.append(
            {
                "$project": {
                    field: 0
                    for field in excluded_fields
                }
            }
        )

        plan.pipeline = pipeline

    return plan


def _large_payload_fields_for_collection(
    schema: dict[str, Any],
    collection: str,
) -> list[str]:
    """Large payload fields for collection."""
    fields = (
        schema.get("collections", {})
        .get(collection, {})
        .get("fields", {})
    )

    return sorted(
        field
        for field in fields
        if _is_large_payload_field(field)
    )


def _merge_exclusion_projection(
    projection: dict[str, Any] | None,
    excluded_fields: list[str],
) -> dict[str, Any]:
    """Merge exclusion projection."""
    if not projection:
        return {
            field: 0
            for field in excluded_fields
        }

    has_inclusions = any(
        value in (1, True)
        for key, value in projection.items()
        if key != "_id"
    )

    if has_inclusions:
        cleaned = {
            key: value
            for key, value in projection.items()
            if not _is_large_payload_field(key)
        }

        has_clean_inclusions = any(
            value in (1, True)
            for key, value in cleaned.items()
            if key != "_id"
        )

        return (
            cleaned
            if has_clean_inclusions
            else {
                field: 0
                for field in excluded_fields
            }
        )

    merged = dict(projection)

    for field in excluded_fields:
        merged[field] = 0

    return merged


def _strip_large_payload_fields(value: Any) -> Any:
    """Strip large payload fields."""
    if isinstance(value, dict):
        return {
            key: _strip_large_payload_fields(child)
            for key, child in value.items()
            if not _is_large_payload_field(key)
        }

    if isinstance(value, list):
        return [
            _strip_large_payload_fields(child)
            for child in value
        ]

    return value


def _is_large_payload_field(path: str) -> bool:
    """Is large payload field."""
    normalized = path.lower()
    leaf = normalized.split(".")[-1].replace("[]", "")

    return (
        leaf.endswith("_json")
        or any(marker in leaf for marker in LARGE_FIELD_MARKERS)
    )


def _retarget_plan_to_best_collection(question: str, plan: QueryPlan, schema: dict[str, Any]) -> QueryPlan:
    """Retarget plan to best collection."""
    ranked = _rank_collections(question, schema)
    if not ranked:
        return plan

    best_collection, best_score = ranked[0]
    chosen_score = dict(ranked).get(plan.collection, 0)
    if best_collection == plan.collection or best_score < chosen_score + 2:
        return plan

    if not _plan_can_be_retargeted(plan, schema.get("collections", {}).get(best_collection, {})):
        return plan

    retargeted = copy.deepcopy(plan)
    retargeted.collection = best_collection
    if plan.operation == "find":
        retargeted.filter = {}
        retargeted.sort = _sort_if_supported(plan.sort, schema, best_collection)
    retargeted.reasoning = (
        f"{plan.reasoning} Retargeted to {best_collection} because the schema fields/examples "
        "matched the question better than the original collection."
    ).strip()
    return retargeted


def _rank_collections(question: str, schema: dict[str, Any]) -> list[tuple[str, int]]:
    """Rank collections."""
    terms = _question_terms(question)
    ranked: list[tuple[str, int]] = []
    for collection_name, collection_schema in schema.get("collections", {}).items():
        fields = collection_schema.get("fields", {})
        haystack_parts = [collection_name, *fields.keys()]
        for field_schema in fields.values():
            haystack_parts.extend(str(example) for example in field_schema.get("examples", [])[:3])
        collection_label = collection_name.lower().replace("_", " ")
        haystack = " ".join(haystack_parts).lower().replace("_", " ")
        score = 0
        for term in terms:
            variants = _term_variants(term)
            if any(variant == collection_label for variant in variants):
                score += 4
            elif any(variant in collection_label for variant in variants):
                score += 2
            elif any(variant in haystack for variant in variants):
                score += 1
        ranked.append((collection_name, score))
    return sorted(ranked, key=lambda item: item[1], reverse=True)


def _question_terms(question: str) -> list[str]:
    """Question terms."""
    stop_words = {"the", "and", "for", "with", "from", "show", "get", "give", "info", "list", "what", "which"}
    return [
        term
        for term in re.split(r"[^a-z0-9]+", question.lower().replace("_", " "))
        if len(term) > 2 and term not in stop_words
    ]


def _term_variants(term: str) -> set[str]:
    """Term variants."""
    variants = {term}
    if term.endswith("s") and len(term) > 3:
        variants.add(term[:-1])
    return variants


def _plan_can_be_retargeted(plan: QueryPlan, target_collection_schema: dict[str, Any]) -> bool:
    """Plan can be retargeted."""
    if plan.operation == "aggregate":
        return bool(plan.pipeline) and all("$count" in stage or "$limit" in stage for stage in plan.pipeline)

    if not plan.filter:
        return True

    target_fields = set(target_collection_schema.get("fields", {}).keys())
    filter_fields = _field_names_from_filter(plan.filter)
    return bool(filter_fields) and filter_fields.issubset(target_fields)


def _field_names_from_filter(value: Any) -> set[str]:
    """Field names from filter."""
    fields: set[str] = set()
    if isinstance(value, dict):
        for key, child in value.items():
            if not key.startswith("$"):
                fields.add(key)
            fields.update(_field_names_from_filter(child))
    elif isinstance(value, list):
        for child in value:
            fields.update(_field_names_from_filter(child))
    return fields


def _sort_if_supported(sort: list[tuple[str, int]] | None, schema: dict[str, Any], collection: str) -> list[tuple[str, int]] | None:
    """Sort if supported."""
    if not sort:
        return None
    fields = schema.get("collections", {}).get(collection, {}).get("fields", {})
    return sort if all(field in fields for field, _direction in sort) else None


def _fallback_text_lookup_plans(plan: QueryPlan, schema: dict[str, Any]) -> list[QueryPlan]:
    """Fallback text lookup plans."""
    if plan.operation != "find":
        return []

    text_values = _string_values_from_filter(plan.filter)
    if not text_values:
        return []

    fallback_plans: list[QueryPlan] = []
    collection_names = [plan.collection] + [
        collection
        for collection in schema.get("collections", {})
        if collection != plan.collection
    ]

    for collection in collection_names:
        text_fields = _safe_text_fields_for_collection(schema, collection)
        if not text_fields:
            continue
        fallback = copy.deepcopy(plan)
        fallback.collection = collection
        fallback.sort = _sort_if_supported(plan.sort, schema, collection)
        fallback.projection = _merge_exclusion_projection(
            None,
            _large_payload_fields_for_collection(schema, collection),
        )
        fallback.filter = {
            "$or": [
                {field: {"$regex": f"^{re.escape(value)}$", "$options": "i"}}
                for value in text_values
                for field in text_fields
            ]
        }
        fallback.reasoning = (
            f"{plan.reasoning} Fallback: the exact field match returned no rows, "
            f"so the same text was checked against safe text fields in {collection}."
        ).strip()
        fallback_plans.append(fallback)

    return fallback_plans


def _string_values_from_filter(value: Any) -> list[str]:
    """String values from filter."""
    found: list[str] = []

    if isinstance(value, str) and value.strip():
        found.append(value.strip())
    elif isinstance(value, dict):
        for key, child in value.items():
            if key in {"$regex", "$options"}:
                continue
            found.extend(_string_values_from_filter(child))
    elif isinstance(value, list):
        for child in value:
            found.extend(_string_values_from_filter(child))

    return list(dict.fromkeys(found))


def _safe_text_fields_for_collection(schema: dict[str, Any], collection: str) -> list[str]:
    """Safe text fields for collection."""
    fields = schema.get("collections", {}).get(collection, {}).get("fields", {})
    safe_fields: list[str] = []
    for field, field_schema in fields.items():
        if _is_large_payload_field(field):
            continue
        if "str" in field_schema.get("types", []):
            safe_fields.append(field)
    return safe_fields

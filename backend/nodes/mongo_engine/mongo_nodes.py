"""MongoDB executor node implementations for running planned queries."""
from __future__ import annotations

import os

from langchain_core.messages import AIMessage

from database.mongo import (
    MONGODB_DATABASE,
    MONGODB_URI,
)

from models.memory_models import llm as memory_llm

from .engine import MongoAIQueryEngine
from .planner import QueryPlan


mongo_engine = MongoAIQueryEngine(
    mongodb_uri=MONGODB_URI,
    llm=memory_llm,
    database=MONGODB_DATABASE,
    schema_sample_size=int(
        os.getenv("SCHEMA_SAMPLE_SIZE", "25")
    ),
    schema_cache_path=os.getenv(
        "SCHEMA_CACHE_PATH",
        ".cache/mongo_schema.json",
    ),
    result_limit=int(
        os.getenv("QUERY_RESULT_LIMIT", "50")
    ),
)


def plan_mongo_query(state):
    """Build a MongoDB query plan from the latest user message."""

    question = state["messages"][-1].content

    plan = mongo_engine.create_plan(
        question
    )

    return {
        "mongo_plan": plan.model_dump()
    }


def execute_mongo_query(state):
    """Execute a validated MongoDB query plan and format the response."""

    question = state["messages"][-1].content

    plan = QueryPlan.model_validate(
        state["mongo_plan"]
    )

    result = mongo_engine.execute_plan(
        question,
        plan,
    )

    return {
        "messages": [
            AIMessage(
                content=result["answer"]
            )
        ],
        "mongo_results": result["results"],
        "mongo_plan": result["plan"],
    }


def planner_node(state):
    """Compatibility alias for the old planner node name."""
    return plan_mongo_query(state)


def executor_node(state):
    """Compatibility alias for the old executor node name."""
    return execute_mongo_query(state)
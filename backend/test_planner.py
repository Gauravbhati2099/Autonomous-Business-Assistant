from models.memory_models import llm as memory_llm
from nodes.mongo_engine.planner import LLMQueryPlanner

planner = LLMQueryPlanner(memory_llm)

schema = {
    "database": "test",
    "collections": {
        "users": {
            "fields": {
                "name": {
                    "types": ["str"],
                    "examples": ["John"]
                }
            },
            "indexes": []
        }
    }
}

plan = planner.plan(
    "show all users",
    schema,
    20
)

print(type(plan))
print(plan)
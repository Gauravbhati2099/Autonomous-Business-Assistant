"""Catalog node implementation for searching and retrieving catalog items."""
from langchain_core.messages import (
    HumanMessage,
    SystemMessage,
    AIMessage
)

from models.memory_models import llm


def format_catalog_response(
    query: str,
    items: list
):
    """Format a concise assistant response from catalog matches."""
    if not items:
        return (
            "No matching catalog items found."
        )

    catalog_text = ""

    for item in items:

        catalog_text += (
            f"\n"
            f"Item Name: "
            f"{item.get('item_name', 'Not specified')}\n"
            f"Category: "
            f"{item.get('heading', 'Not specified')}\n"
            f"Description: "
            f"{item.get('item_description', 'Not specified')}\n"
            f"Price: "
            f"{item.get('unit_price_inr', 'Not specified')}\n"
            f"Unit: "
            f"{item.get('unit', 'Not specified')}\n"
            f"HSN Code: "
            f"{item.get('hsn_code', 'Not specified')}\n"
        )

    messages = [

        SystemMessage(
            content="""
You are a technical catalog assistant.

Rules:

- Use ONLY the catalog data provided.
- Never invent information.
- Never infer applications.
- Never infer benefits.
- Never infer discounts.
- Never infer recommendations.
- If information is missing, say "Not specified".

Response format:

Product Name

• Category
• Price
• HSN Code
• Key Specifications

Keep response under 120 words.
Do not include marketing language.
Do not include explanations outside catalog data.
"""
        ),

        HumanMessage(
            content=(
                f"Customer Query:\n"
                f"{query}\n\n"
                f"Catalog Data:\n"
                f"{catalog_text}"
            )
        )
    ]

    response = llm.invoke(
        messages
    )

    return response.content


def catalog_node(
    state,
    config
):
    """Search the cached catalog and return the best match."""
    raw_query = (
        state["messages"][-1]
        .content
        .lower()
        .strip()
    )

    print(
        "\nCATALOG QUERY:",
        raw_query
    )

    catalog_items = config[
        "configurable"
    ]["catalog_cache"]

    query = raw_query

    for token in [
        "/catalog",
        "find",
        "show",
        "search",
        "catalog",
        "item"
    ]:
        query = query.replace(
            token,
            ""
        )

    query = query.strip()

    query_tokens = [
        token
        for token in query.split()
        if token
    ]

    scored_results = []

    for item in catalog_items:

        searchable_text = " ".join(
            [
                str(
                    item.get(
                        "item_name",
                        ""
                    )
                ),
                str(
                    item.get(
                        "heading",
                        ""
                    )
                ),
                str(
                    item.get(
                        "item_description",
                        ""
                    )
                ),
                str(
                    item.get(
                        "hsn_code",
                        ""
                    )
                )
            ]
        ).lower()

        score = 0

        for token in query_tokens:

            if token in searchable_text:

                if token.isdigit():
                    score += 5
                else:
                    score += 2

        if score > 0:

            scored_results.append(
                (
                    score,
                    item
                )
            )

    scored_results.sort(
        key=lambda x: x[0],
        reverse=True
    )

    results = [
        item
        for score, item
        in scored_results[:1]
    ]

    if not results:

        response = (
            "No matching catalog items found.\n\n"
            "Try:\n"
            "- PWS 4000\n"
            "- flooring\n"
            "- tile\n"
            "- pedestal"
        )

    else:

        response = format_catalog_response(
            query=query,
            items=results
        )

    return {

        "catalog_results":
            results,

        "messages": [

            AIMessage(
                content=response
            )
        ]
    }

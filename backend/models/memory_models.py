from typing import Literal

from pydantic import BaseModel

from langchain_ollama import (
    ChatOllama,
    OllamaEmbeddings,
)

from dotenv import (
    find_dotenv,
    load_dotenv,
)
import os
from langchain_google_genai import ChatGoogleGenerativeAI



load_dotenv(
    find_dotenv(usecwd=True),
    override=True
)

OLLAMA_MODEL = os.getenv(
    "OLLAMA_MODEL"
)
EMBED_MODEL = os.getenv(
    "EMBED_MODEL"
)

# llm = ChatGoogleGenerativeAI(
#     model="models/gemma-4-31b-it",
#     google_api_key=os.getenv("GOOGLE_API_KEY"),
#      temperature=0,
# )

llm = ChatOllama(
    model=OLLAMA_MODEL, 
    temperature=0,  
    keep_alive=-1 
) 
    
embeddings = OllamaEmbeddings( 
    model=EMBED_MODEL, 
    keep_alive=-1 
)

class Memory(BaseModel):

    content: str

    category: Literal[
        "identity",
        "preference",
        "project",
        "project_context",
        "goal",
        "fact",
    ]

    attribute: str | None = None

    scope: Literal[
        "user",
        "assistant",
        "other",
    ]

class Memories(BaseModel):
    memories: list[Memory]


class MemoryReview(BaseModel):

    should_store: bool

    importance: int

    confidence: float

    reason: str



memory_extractor = (
    llm.with_structured_output(
        Memories
    )
)

memory_reviewer = (
    llm.with_structured_output(
        MemoryReview
    )
)
"""Schemas, prompts, and helper models used by memory extraction and storage."""

"""Pydantic request and response schemas used by backend API endpoints."""
from pydantic import BaseModel
from pydantic import Field


class ConversationRequest(BaseModel):
    """Pydantic model for ConversationRequest data used by the backend API."""
    user_id: str
    title: str | None = Field(
        default="New Conversation"
    )


class ChatRequest(BaseModel):
    """Pydantic model for ChatRequest data used by the backend API."""
    user_id: str
    conversation_id: str
    message: str


class ChatResponse(BaseModel):
    """Pydantic model for ChatResponse data used by the backend API."""
    response: str
    conversation_id: str

"""Pydantic request and response models used by the backend API."""

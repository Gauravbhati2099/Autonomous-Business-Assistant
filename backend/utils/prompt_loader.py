"""Helpers for loading prompt text from the local prompt directory."""

from pathlib import Path


PROMPTS_DIR = Path(__file__).resolve().parent.parent / "prompts"


def load_prompt(filename: str) -> str:
    """Load a prompt file from `backend/prompts/`."""
    return (PROMPTS_DIR / filename).read_text(encoding="utf-8")


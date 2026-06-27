"""
Shared data models for the DevServer.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from datetime import datetime
from enum import Enum, auto
from pathlib import Path


# ==========================================================
# Process Status
# ==========================================================


class ProcessStatus(Enum):
    """
    Lifecycle state of a managed process.
    """

    WAITING = auto()

    STARTING = auto()

    RUNNING = auto()

    STOPPING = auto()

    STOPPED = auto()

    FAILED = auto()

    RESTARTING = auto()


# ==========================================================
# Static Service Configuration
# ==========================================================


@dataclass(slots=True, frozen=True)
class Service:
    """
    Immutable service configuration.
    """

    id: str

    name: str

    executable: str

    args: list[str]

    cwd: Path

    port: int | None = None

    startup_delay: float = 0.0

    enabled: bool = True

    restart_on_crash: bool = True

    dependencies: tuple[str, ...] = ()


# ==========================================================
# Runtime State
# ==========================================================


@dataclass(slots=True)
class ProcessState:
    """
    Mutable runtime information.
    """

    pid: int | None = None

    status: ProcessStatus = ProcessStatus.WAITING

    started_at: datetime | None = None

    stopped_at: datetime | None = None

    startup_duration: float | None = None

    uptime_seconds: float = 0.0

    exit_code: int | None = None

    restart_count: int = 0

    last_health_check: datetime | None = None

    last_error: str | None = None


# ==========================================================
# Runtime Object
# ==========================================================


@dataclass(slots=True)
class ManagedService:
    """
    Runtime wrapper around a Service.
    """

    service: Service

    state: ProcessState = field(default_factory=ProcessState)

    process: object | None = None
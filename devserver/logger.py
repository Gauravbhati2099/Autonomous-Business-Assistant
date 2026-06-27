"""
Central log manager.
"""

from __future__ import annotations

from collections import deque
from dataclasses import dataclass
from datetime import datetime
from threading import Lock


@dataclass(slots=True)
class LogEntry:

    timestamp: datetime

    service: str

    message: str


class LogManager:

    def __init__(self, max_entries: int = 500):

        self.logs = deque(maxlen=max_entries)

        self.lock = Lock()

    # -----------------------------------------------------

    def add(self, service: str, message: str):

        with self.lock:

            self.logs.append(
                LogEntry(
                    timestamp=datetime.now(),
                    service=service,
                    message=message.rstrip(),
                )
            )

    # -----------------------------------------------------

    def latest(self, limit: int = 50):

        with self.lock:

            return list(self.logs)[-limit:]

    # -----------------------------------------------------

    def clear(self):

        with self.lock:

            self.logs.clear()
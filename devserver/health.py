"""
Health checking utilities.
"""

from __future__ import annotations

import socket
import time


class HealthChecker:

    @staticmethod
    def wait_for_port(
        host: str,
        port: int,
        timeout: float = 30,
        interval: float = 0.5,
    ) -> bool:

        deadline = time.time() + timeout

        while time.time() < deadline:

            try:

                with socket.create_connection(
                    (host, port),
                    timeout=1,
                ):
                    return True

            except OSError:

                time.sleep(interval)

        return False
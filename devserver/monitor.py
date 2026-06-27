"""
Background service monitor.
"""

from __future__ import annotations

import threading
import time

from .manager import ProcessManager
from .health import HealthChecker


class ServiceMonitor:

    def __init__(self, manager: ProcessManager):

        self.manager = manager

        self.running = False

        self.thread = None

    # --------------------------------------------------------

    def start(self):

        if self.running:
            return

        self.running = True

        self.thread = threading.Thread(
            target=self.run,
            daemon=True,
        )

        self.thread.start()

    # --------------------------------------------------------

    def stop(self):

        self.running = False

    # --------------------------------------------------------

    def run(self):

        while self.running:

            for process in self.manager:

                if not process.config.enabled:
                    continue

                if process.is_running():
                    continue

                if not process.config.restart_on_crash:
                    continue

                print(f"[MONITOR] Restarting {process.config.name}")

                process.restart()

                if process.config.port:

                    HealthChecker.wait_for_port(
                        "127.0.0.1",
                        process.config.port,
                    )

            time.sleep(1)
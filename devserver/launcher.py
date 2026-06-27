"""
DevServer entry point.

Responsible for:

- Creating the ProcessManager
- Starting services
- Starting the monitor
- Running the dashboard
- Graceful shutdown
"""

from __future__ import annotations

import signal
import threading
import time
import webbrowser

from .config import AUTO_OPEN_BROWSER, FRONTEND_URL
from .manager import ProcessManager
from .monitor import ServiceMonitor
from .ui import Dashboard


class DevServer:

    def __init__(self):

        self.manager = ProcessManager()

        self.dashboard = Dashboard(self.manager)

        self.monitor = ServiceMonitor(self.manager)

        self.running = False

    # =====================================================

    def start(self):

        self.running = True

        self.manager.start_all()

        self.monitor.start()

        if AUTO_OPEN_BROWSER:

            threading.Thread(
                target=self._open_browser,
                daemon=True,
            ).start()

        try:

            self.dashboard.run()

        except KeyboardInterrupt:

            self.shutdown()

    # =====================================================

    def shutdown(self):

        if not self.running:
            return

        self.running = False

        self.manager.logger.add(
            "SYSTEM",
            "Stopping DevServer..."
        )

        self.monitor.stop()

        self.manager.stop_all()

        self.manager.logger.add(
            "SYSTEM",
            "Shutdown complete."
        )

    # =====================================================

    def _open_browser(self):

        """
        Wait for the frontend before opening a browser.
        """

        time.sleep(2)

        try:

            webbrowser.open(FRONTEND_URL)

            self.manager.logger.add(
                "SYSTEM",
                f"Opened {FRONTEND_URL}"
            )

        except Exception as e:

            self.manager.logger.add(
                "SYSTEM",
                str(e)
            )


# =========================================================

server = DevServer()


def shutdown_handler(signum, frame):

    server.shutdown()

    raise SystemExit


signal.signal(signal.SIGINT, shutdown_handler)
signal.signal(signal.SIGTERM, shutdown_handler)


if __name__ == "__main__":

    server.start()
"""
Managed process implementation.
"""

from __future__ import annotations

import subprocess
import threading
import time
from datetime import datetime

from .health import HealthChecker
from .logger import LogManager
from .models import ManagedService, ProcessStatus


class ManagedProcess:

    def __init__(
        self,
        managed_service: ManagedService,
        logger: LogManager,
    ):

        self.service = managed_service
        self.logger = logger

    # ==========================================================
    # Shortcuts
    # ==========================================================

    @property
    def config(self):
        return self.service.service

    @property
    def state(self):
        return self.service.state

    @property
    def process(self):
        return self.service.process

    # ==========================================================
    # Status
    # ==========================================================

    def is_running(self) -> bool:

        return (
            self.service.process is not None
            and self.service.process.poll() is None
        )

    # ==========================================================
    # Start
    # ==========================================================

    def start(self):

        if self.is_running():
            return

        self.state.status = ProcessStatus.STARTING

        self.logger.add(
            self.config.name,
            "Starting..."
        )

        started = time.perf_counter()

        process = subprocess.Popen(

            [self.config.executable, *self.config.args],

            cwd=self.config.cwd,

            stdout=subprocess.PIPE,

            stderr=subprocess.STDOUT,

            stdin=subprocess.DEVNULL,

            text=True,

            bufsize=1,

            creationflags=subprocess.CREATE_NEW_PROCESS_GROUP,

        )

        self.service.process = process

        self.state.pid = process.pid

        self.state.started_at = datetime.now()

        threading.Thread(

            target=self._stream_logs,

            daemon=True,

        ).start()

        # ------------------------------------------------------

        if self.config.port:

            ok = HealthChecker.wait_for_port(

                "127.0.0.1",

                self.config.port,

                timeout=30,

            )

            if not ok:

                self.state.status = ProcessStatus.FAILED

                self.state.last_error = "Health check failed"

                self.logger.add(

                    self.config.name,

                    "Health check failed.",

                )

                return

        # ------------------------------------------------------

        self.state.status = ProcessStatus.RUNNING

        self.state.startup_duration = (

            time.perf_counter() - started

        )

        self.logger.add(

            self.config.name,

            f"Running ({self.state.startup_duration:.2f}s)",

        )

    # ==========================================================
    # Stop
    # ==========================================================

    def stop(self):

        if not self.is_running():
            return

        self.state.status = ProcessStatus.STOPPING

        self.logger.add(

            self.config.name,

            "Stopping..."

        )

        self.service.process.terminate()

        self.service.process.wait()

        self.state.status = ProcessStatus.STOPPED

        self.state.stopped_at = datetime.now()

        self.logger.add(

            self.config.name,

            "Stopped."

        )

    # ==========================================================
    # Restart
    # ==========================================================

    def restart(self):

        self.state.status = ProcessStatus.RESTARTING

        self.state.restart_count += 1

        self.logger.add(

            self.config.name,

            "Restarting..."

        )

        self.stop()

        self.start()

    # ==========================================================
    # Log Streaming
    # ==========================================================

    def _stream_logs(self):

        process = self.service.process

        if process is None:
            return

        if process.stdout is None:
            return

        for line in process.stdout:

            line = line.strip()

            if line:

                self.logger.add(

                    self.config.name,

                    line,

                )

        exit_code = process.poll()

        self.state.exit_code = exit_code

        if self.state.status not in (

            ProcessStatus.STOPPING,

            ProcessStatus.STOPPED,

        ):

            self.state.status = ProcessStatus.FAILED

            self.state.last_error = (

                f"Exited with code {exit_code}"

            )

            self.logger.add(

                self.config.name,

                f"Exited ({exit_code})",

            )
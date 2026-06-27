"""
devserver.manager

Coordinates every managed service.
"""

from __future__ import annotations

from .config import SERVICES
from .dependency import DependencyResolver
from .health import HealthChecker
from .logger import LogManager
from .models import ManagedService
from .process import ManagedProcess


class ProcessManager:

    def __init__(self):

        # One logger shared by the entire DevServer
        self.logger = LogManager()

        # Dependency graph
        self.resolver = DependencyResolver(SERVICES)

        # Service registry
        self.services: dict[str, ManagedProcess] = {}

        for service in SERVICES:

            managed = ManagedService(service)

            process = ManagedProcess(
                managed,
                self.logger,
            )

            self.services[service.id] = process

    # ==========================================================
    # Lookup
    # ==========================================================

    def get(self, service_id: str) -> ManagedProcess | None:

        return self.services.get(service_id)

    # ==========================================================
    # Startup
    # ==========================================================

    def start_all(self):

        self.logger.add(
            "SYSTEM",
            "Starting DevServer..."
        )

        for service in self.resolver.startup_order():

            process = self.services[service.id]

            if not process.config.enabled:
                continue

            self.logger.add(
                "SYSTEM",
                f"Starting {process.config.name}"
            )

            process.start()

            if process.config.port:

                ok = HealthChecker.wait_for_port(
                    "127.0.0.1",
                    process.config.port,
                    timeout=30,
                )

                if ok:

                    self.logger.add(
                        "SYSTEM",
                        f"{process.config.name} is healthy"
                    )

                else:

                    self.logger.add(
                        "SYSTEM",
                        f"{process.config.name} failed health check"
                    )

    # ==========================================================
    # Shutdown
    # ==========================================================

    def stop_all(self):

        self.logger.add(
            "SYSTEM",
            "Stopping DevServer..."
        )

        for service in self.resolver.shutdown_order():

            process = self.services[service.id]

            process.stop()

        self.logger.add(
            "SYSTEM",
            "Shutdown complete."
        )

    # ==========================================================
    # Restart
    # ==========================================================

    def restart(self, service_id: str):

        process = self.get(service_id)

        if process is None:

            raise ValueError(
                f"Unknown service '{service_id}'"
            )

        self.logger.add(
            "SYSTEM",
            f"Restarting {process.config.name}"
        )

        process.restart()

    # ==========================================================
    # Status
    # ==========================================================

    def status(self):

        data = {}

        for service_id, process in self.services.items():

            data[service_id] = {

                "name": process.config.name,

                "running": process.is_running(),

                "pid": process.state.pid,

                "port": process.config.port,

                "restart_count": process.state.restart_count,

            }

        return data

    # ==========================================================
    # Iteration
    # ==========================================================

    def __iter__(self):

        return iter(self.services.values())
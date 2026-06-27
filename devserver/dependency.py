"""
devserver.dependency

Dependency graph utilities.

Responsible for:

- Validating dependencies
- Computing startup order
- Computing shutdown order
"""

from __future__ import annotations

from collections import deque

from .models import Service


class DependencyResolver:
    """
    Resolves service startup/shutdown order using
    topological sorting (Kahn's Algorithm).
    """

    def __init__(self, services: list[Service]):

        self.services = services

        self.lookup = {
            service.id: service
            for service in services
        }

    # ==========================================================
    # Validation
    # ==========================================================

    def validate(self):

        """
        Ensure every dependency references a valid service.
        """

        for service in self.services:

            for dependency in service.dependencies:

                if dependency not in self.lookup:

                    raise ValueError(
                        f"{service.id} depends on unknown service "
                        f"'{dependency}'"
                    )

    # ==========================================================
    # Startup Order
    # ==========================================================

    def startup_order(self) -> list[Service]:

        """
        Returns services in dependency-safe startup order.
        """

        self.validate()

        indegree = {
            service.id: 0
            for service in self.services
        }

        graph = {
            service.id: []
            for service in self.services
        }

        for service in self.services:

            for dependency in service.dependencies:

                graph[dependency].append(service.id)

                indegree[service.id] += 1

        queue = deque()

        for service in self.services:

            if indegree[service.id] == 0:

                queue.append(service.id)

        ordered = []

        while queue:

            current = queue.popleft()

            ordered.append(self.lookup[current])

            for child in graph[current]:

                indegree[child] -= 1

                if indegree[child] == 0:

                    queue.append(child)

        if len(ordered) != len(self.services):

            raise RuntimeError(
                "Circular dependency detected."
            )

        return ordered

    # ==========================================================
    # Shutdown Order
    # ==========================================================

    def shutdown_order(self) -> list[Service]:

        """
        Shutdown is simply the reverse startup order.
        """

        return list(reversed(self.startup_order()))
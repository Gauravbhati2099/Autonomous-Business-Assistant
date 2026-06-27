"""
Rich dashboard.

Rendering only.
"""

from __future__ import annotations

from rich.align import Align
from rich.console import Console
from rich.layout import Layout
from rich.live import Live
from rich.panel import Panel
from rich.table import Table
from rich.text import Text

from .manager import ProcessManager


class Dashboard:

    def __init__(self, manager: ProcessManager):

        self.manager = manager

        self.console = Console()

        self.layout = Layout()

        self.layout.split_column(

            Layout(name="header", size=3),

            Layout(name="services", size=10),

            Layout(name="logs"),

        )

    # ======================================================

    def build_header(self):

        return Panel(

            Align.center(

                "[bold cyan]AI PLATFORM DEVELOPMENT SERVER[/bold cyan]"

            )

        )

    # ======================================================

    def build_services(self):

        table = Table(expand=True)

        table.add_column("Service")
        table.add_column("Status")
        table.add_column("PID")
        table.add_column("Port")

        for process in self.manager:

            running = process.is_running()

            status = (
                "[green]● Running[/green]"
                if running
                else "[red]● Stopped[/red]"
            )

            pid = str(process.state.pid or "-")

            port = str(process.config.port or "-")

            table.add_row(

                process.config.name,

                status,

                pid,

                port,

            )

        return Panel(table, title="Services")

    # ======================================================

    def build_logs(self):

        text = Text()

        entries = self.manager.logger.latest(25)

        for entry in entries:

            timestamp = entry.timestamp.strftime("%H:%M:%S")

            text.append(
                f"{timestamp} ",
                style="cyan",
            )

            text.append(
                f"{entry.service:<12}",
                style="green",
            )

            text.append(
                entry.message,
            )

            text.append("\n")

        return Panel(

            text,

            title="Live Logs",

        )

    # ======================================================

    def update(self):

        self.layout["header"].update(

            self.build_header()

        )

        self.layout["services"].update(

            self.build_services()

        )

        self.layout["logs"].update(

            self.build_logs()

        )

    # ======================================================

    def run(self):

        with Live(

            self.layout,

            console=self.console,

            refresh_per_second=5,

        ) as live:

            while True:

                self.update()

                live.update(self.layout)
"""Helpers for exporting LangGraph diagrams to the backend graphs folder."""
from pathlib import Path


def save_graph(
    graph,
    filename: str,
):
    """Render a LangGraph diagram to `graphs/<filename>.png`."""

    graphs_dir = Path(
        "graphs"
    )

    graphs_dir.mkdir(
        exist_ok=True
    )

    png_data = (
        graph.get_graph()
        .draw_mermaid_png()
    )

    output_file = graphs_dir / f"{filename}.png"

    with open(
        output_file,
        "wb"
    ) as f:

        f.write(
            png_data
        )

    print(
        f"Graph saved as "
        f"{output_file}"
    )

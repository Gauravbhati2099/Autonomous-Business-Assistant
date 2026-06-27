"""
devserver.config

Static configuration for the DevServer.
"""

from pathlib import Path
from shutil import which

from .models import Service

# ==========================================================
# Project Paths
# ==========================================================

ROOT_DIR = Path(__file__).resolve().parent.parent

BACKEND_DIR = ROOT_DIR / "backend"
FRONTEND_DIR = ROOT_DIR / "frontend"

REDIS_DIR = Path(r"D:\redis")

# ==========================================================
# Virtual Environment
# ==========================================================

VENV_DIR = ROOT_DIR / ".venv"

PYTHON_EXE = VENV_DIR / "Scripts" / "python.exe"

# ==========================================================
# Executables
# ==========================================================

REDIS_EXE = REDIS_DIR / "redis-server.exe"

NPM_EXE = which("npm.cmd")

if NPM_EXE is None:
    raise RuntimeError(
        "npm.cmd not found. Please install Node.js or add it to PATH."
    )

# ==========================================================
# Ports
# ==========================================================

REDIS_PORT = 6379
BACKEND_PORT = 8000
FRONTEND_PORT = 5173

# ==========================================================
# Browser
# ==========================================================

AUTO_OPEN_BROWSER = True

FRONTEND_URL = f"http://localhost:{FRONTEND_PORT}"

# ==========================================================
# Services
# ==========================================================

SERVICES = [

    # ------------------------------------------------------
    # Redis
    # ------------------------------------------------------

    Service(
        id="redis",
        name="Redis",

        executable=str(REDIS_EXE),

        args=[],

        cwd=REDIS_DIR,

        port=REDIS_PORT,

        startup_delay=1,

        dependencies=(),
    ),

    # ------------------------------------------------------
    # Backend
    # ------------------------------------------------------

    Service(
        id="backend",
        name="Backend",

        executable=str(PYTHON_EXE),

        args=[
            "-m",
            "uvicorn",
            "app:app",
            "--reload",
        ],

        cwd=BACKEND_DIR,

        port=BACKEND_PORT,

        startup_delay=1,

        dependencies=(
            "redis",
        ),
    ),

    # ------------------------------------------------------
    # Workers
    # ------------------------------------------------------
    Service(
        id="worker",
        name="Background Worker",

        executable=str(PYTHON_EXE),

        args=[
            "-m",
            "dramatiq",
            "workers.main",
            "--processes",
            "1",
            "--threads",
            "1",
        ],

        cwd=BACKEND_DIR,

        startup_delay=1,

        dependencies=(
            "redis",
            "backend",
        ),
    ),
    # ------------------------------------------------------
    # Frontend
    # ------------------------------------------------------

    Service(
        id="frontend",
        name="Frontend",

        executable=NPM_EXE,

        args=[
            "run",
            "dev",
        ],

        cwd=FRONTEND_DIR,

        port=FRONTEND_PORT,

        startup_delay=1,

        dependencies=(
            "backend",
        ),
    ),
]

# ==========================================================
# Logging
# ==========================================================

MAX_LOG_LINES = 500

# ==========================================================
# Monitoring
# ==========================================================

HEALTH_CHECK_INTERVAL = 2.0

AUTO_RESTART = True

RESTART_DELAY = 3.0
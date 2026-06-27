"""
Load every Dramatiq actor.

The worker process only needs to import this module.
"""

# Broker must be imported first
from .broker import broker

# Register every actor
from .process_memory import *
from .document_worker import *
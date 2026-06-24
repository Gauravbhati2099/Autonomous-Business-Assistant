"""Telemetry helpers for tracing, span creation, and OpenTelemetry integration in the backend."""
import logging
import os

from opentelemetry import trace
from opentelemetry._logs import set_logger_provider
from opentelemetry.exporter.otlp.proto.http._log_exporter import OTLPLogExporter
from opentelemetry.exporter.otlp.proto.http.trace_exporter import OTLPSpanExporter
from opentelemetry.instrumentation.fastapi import FastAPIInstrumentor
from opentelemetry.instrumentation.logging import LoggingInstrumentor
from opentelemetry.sdk._logs import LoggerProvider, LoggingHandler
from opentelemetry.sdk._logs.export import (
    BatchLogRecordProcessor,
    ConsoleLogRecordExporter,
)
from opentelemetry.sdk.resources import Resource
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.trace.export import (
    BatchSpanProcessor,
    ConsoleSpanExporter,
)


_configured = False
_fastapi_instrumented = False


def telemetry_enabled():
    """Return whether telemetry should be initialized from the environment."""
    return os.getenv(
        "OTEL_ENABLED",
        "true"
    ).lower() not in {
        "0",
        "false",
        "no",
        "off",
    }


def _resource():
    """Resource."""
    return Resource.create(
        {
            "service.name": os.getenv(
                "OTEL_SERVICE_NAME",
                "persistent-chat"
            ),
            "service.version": os.getenv(
                "OTEL_SERVICE_VERSION",
                "0.1.0"
            ),
            "deployment.environment": os.getenv(
                "OTEL_ENVIRONMENT",
                os.getenv(
                    "ENVIRONMENT",
                    "local"
                )
            ),
        }
    )


def setup_telemetry():
    """Setup telemetry."""
    global _configured

    if (
        _configured
        or not telemetry_enabled()
    ):
        return

    resource = _resource()
    endpoint = os.getenv(
        "OTEL_EXPORTER_OTLP_ENDPOINT"
    )

    tracer_provider = TracerProvider(
        resource=resource
    )
    trace.set_tracer_provider(
        tracer_provider
    )

    span_exporter = (
        OTLPSpanExporter()
        if endpoint
        else ConsoleSpanExporter()
    )
    tracer_provider.add_span_processor(
        BatchSpanProcessor(
            span_exporter
        )
    )

    logger_provider = LoggerProvider(
        resource=resource
    )
    set_logger_provider(
        logger_provider
    )

    log_exporter = (
        OTLPLogExporter()
        if endpoint
        else ConsoleLogRecordExporter()
    )
    logger_provider.add_log_record_processor(
        BatchLogRecordProcessor(
            log_exporter
        )
    )

    otel_handler = LoggingHandler(
        level=logging.INFO,
        logger_provider=logger_provider
    )
    logging.getLogger().addHandler(
        otel_handler
    )

    LoggingInstrumentor().instrument(
        set_logging_format=True
    )

    _configured = True


def instrument_fastapi(app):
    """Instrument fastapi."""
    global _fastapi_instrumented

    if (
        _fastapi_instrumented
        or not telemetry_enabled()
    ):
        return

    setup_telemetry()

    FastAPIInstrumentor.instrument_app(
        app,
        excluded_urls="/health"
    )

    _fastapi_instrumented = True


def get_tracer(name=__name__):
    """Retrieve the requested value or resource."""
    setup_telemetry()

    return trace.get_tracer(name)


def current_trace_context():
    """Current trace context."""
    span_context = trace.get_current_span().get_span_context()

    if not span_context.is_valid:
        return {}

    return {
        "trace_id": format(
            span_context.trace_id,
            "032x"
        ),
        "span_id": format(
            span_context.span_id,
            "016x"
        ),
    }

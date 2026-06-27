# PWS Intelligent Assistant Platform

![Python](https://img.shields.io/badge/python-yellow?style=for-the-badge&logo=python) ![FastAPI](https://img.shields.io/badge/FastAPI-005571?style=for-the-badge&logo=fastapi) ![LangGraph](https://img.shields.io/badge/LangGraph-black?style=for-the-badge&logo=langchain) ![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql) ![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb) ![Ollama](https://img.shields.io/badge/Ollama-LLM-blue?style=for-the-badge) ![AI](https://img.shields.io/badge/AI-powered-brightgreen?style=for-the-badge) ![automation](https://img.shields.io/badge/automation-orange?style=for-the-badge) ![dramatiq](https://img.shields.io/badge/dramatiq-purple?style=for-the-badge) ![redis](https://img.shields.io/badge/redis-green?style=for-the-badge)

## Executive Summary

The PWS Intelligent Assistant Platform is a robust, backend-first conversational system meticulously engineered around **LangGraph**, **FastAPI**, **PostgreSQL**, and **MongoDB**. This platform is designed to deliver a comprehensive suite of features, including persistent chat, advanced long-term memory capabilities, identity-aware request routing, secure MongoDB querying, streamlined document request workflows, and extensive observability for both real-time request handling and asynchronous background jobs.

This README serves as a detailed backend case study, providing an in-depth explanation of each component's functionality, their interconnections, and the architectural rationale behind the system's modular design.

## System Diagrams

### Main Graph

![Main graph](backend/graphs/main_graph.png)

The main graph orchestrates the entire request path for the intelligent assistant, ensuring a coherent and secure conversational flow:

1.  **Identity Resolution**: Authenticates and resolves the caller's identity.
2.  **Access Scope Construction**: Builds a granular access scope based on the resolved identity.
3.  **Memory Retrieval**: Retrieves contextually relevant memories pertinent to the current turn of the conversation.
4.  **Intelligent Routing**: Routes the request to the appropriate handler: chat, MongoDB operations, catalog services, or document workflows.
5.  **Response Generation**: Concludes the processing branch and returns the final, synthesized response to the user.

### Memory Graph

![Memory graph](backend/graphs/memory_graph.png)

The memory graph operates independently of the main chat graph, managing the full lifecycle of the assistant's long-term memory. This separation ensures dedicated and optimized memory handling:

1.  **Memory Extraction**: Identifies and extracts candidate memories from recent user messages.
2.  **Memory Review**: Evaluates each candidate memory for its usefulness, relevance, and durability.
3.  **Persistent Storage**: Stores approved and validated memories in a robust, persistent storage solution.
4.  **Memory Audit**: Regularly audits the memory store to identify and clean up stale, duplicate, or conflicting entries, maintaining memory hygiene.

## Backend Architecture

The backend is structured into distinct, focused layers, promoting clear separation of concerns, maintainability, and scalability:

*   `backend/app.py`: The central FastAPI application entry point, responsible for hosting the HTTP API, managing the application lifecycle (startup/shutdown), configuring middleware (CORS, rate limiting), setting up tracing and logging, and maintaining shared application state.
*   `backend/graph.py`: Defines the primary conversational workflow using LangGraph, outlining the sequence of nodes and transitions for processing user requests.
*   `backend/memory_graph.py`: Defines the dedicated memory lifecycle workflow using LangGraph, detailing how memories are extracted, reviewed, stored, and audited.
*   `backend/nodes/`: This directory houses the business logic for each individual graph node. It's further organized into subdirectories based on functionality:
    *   `backend/nodes/auth/`: Contains logic for access control and authorization (`access_denied.py`, `authorize_request.py`).
    *   `backend/nodes/catalog/`: Handles interactions with the product or service catalog (`catalog.py`).
    *   `backend/nodes/chat/`: Implements the core conversational logic (`chat_node.py`).
    *   `backend/nodes/email/`: Manages document generation, sending, and status updates (`document_generator.py`, `document_request_node.py`, `document_sender.py`, `document_status_node.py`, `document_worker.py`).
    *   `backend/nodes/identity/`: Processes user identity resolution and scope building (`build_scope.py`, `resolve_identity.py`).
    *   `backend/nodes/memory/`: Contains all memory-related operations, such as extraction, storage, retrieval, cleanup, and auditing (`audit_memory_node.py`, `delete_memory.py`, `memory_cleanup.py`, `memory_dedupe.py`, `memory_extraction.py`, `memory_graph_nodes.py`, `memory_retrieval.py`, `memory_storage.py`, `memory_utils.py`, `memory_worker_service.py`, `memory_worker.py`, `retrieve_memory.py`, `review_memory_node.py`, `store_memory.py`, `update_memory.py`).
    *   `backend/nodes/mongo_engine/`: Provides a safe and structured interface for interacting with MongoDB, including schema management and query planning (`engine.py`, `mongo_nodes.py`, `planner.py`, `safety.py`, `schema_cache.py`, `schema.py`).
    *   `backend/nodes/router/`: Manages command routing within the graph (`command_router.py`).
*   `backend/models/`: Defines the data schemas for requests, responses, graph state, and memory structures, ensuring data consistency and validation.
*   `backend/observability/`: Centralizes tools and helpers for telemetry, tracing, logging, and timing, enabling comprehensive system monitoring (`telemetry.py`, `utils.py`).
*   `backend/prompts/`: Stores various prompts used by the Language Model (LLM) for different functionalities, such as chat responses (`chat_system.txt`, `memory_extraction.txt`, `memory_review.txt`, `mongo_planner.txt`).
*   `backend/routes/`: Defines the API endpoints for the FastAPI application, routing incoming HTTP requests to the appropriate handlers (`chat.py`, `conversations.py`, `health.py`).
*   `backend/utils/`: Contains a collection of reusable utility functions and helpers that support various parts of the backend (`graph_utils.py`, `prompt_loader.py`, `request_id.py`).
*   `backend/workers/` and `backend/nodes/*/worker.py`: Handle asynchronous background processing tasks, offloading heavy computations or long-running operations from the main request path.
*   `backend/graphs/`: Stores the visual representations (PNG images) of the generated LangGraph diagrams.

This intentional separation significantly enhances the system's flexibility and robustness by making it easier to:

*   **Extend Functionality**: Add new conversational workflows or features without necessitating extensive modifications to the existing API structure.
*   **Isolate Memory Processing**: Keep complex memory handling logic distinct from real-time chat response generation, optimizing performance and maintainability for both.
*   **Ensure Data Safety**: Implement and enforce safe and auditable access patterns for MongoDB operations, protecting sensitive data.
*   **Improve Observability**: Monitor latency, trace execution paths, and identify failures independently across different system components, facilitating quicker debugging and performance tuning.

## How The System Works

### 1. Application Startup

The `backend/app.py` file serves as the core entry point for the FastAPI application. During its lifespan startup routine, it performs critical initialization steps:

*   **Environment Configuration**: Loads necessary environment variables from a `.env` file, ensuring flexible deployment.
*   **PostgreSQL Connection**: Establishes a connection to PostgreSQL using the `DATABASE_URL` environment variable.
*   **Persistence Initialization**: Initializes `PostgresStore` for persistent graph state storage and memory indexing, and `PostgresSaver` for checkpointing graph states, enabling conversational persistence and recovery.
*   **Graph Construction**: Dynamically builds the main conversational graph using logic defined in `backend/graph.py` and the memory lifecycle graph from `backend/memory_graph.py`.
*   **Graph Visualization**: Saves visual diagrams of both the main and memory graphs into the `backend/graphs/` directory for documentation and debugging.
*   **MongoDB Connections**: Establishes connections to MongoDB instances for managing catalog and document-request specific data.
*   **Middleware and Telemetry**: Attaches essential middleware components, including rate limiting (using `slowapi`), CORS policies, detailed telemetry (via `backend/observability/telemetry.py`), and request logging, to ensure security, performance, and monitoring.

This elaborate startup phase is crucial for the application's stability and functionality, as it ensures all necessary backend dependencies are initialized and available, allowing the API to gracefully fail early if any critical component is missing.

### 2. Identity Resolution

The very first step within the main conversational graph is **identity resolution**. This process is fundamental as the resolved user identity forms the basis for numerous downstream decisions and security measures:

*   **Access Control**: Determines precisely what data and functionalities the user is authorized to access.
*   **Memory Namespace**: Selects the correct, isolated memory namespace for the current user, ensuring personalized and private conversational history.
*   **MongoDB Collection Selection**: Guides the choice of appropriate MongoDB collections for user-specific data operations, preventing unauthorized data access.
*   **Conversation Isolation**: Ensures that conversations are properly isolated by individual user and thread, maintaining context and preventing cross-user data leakage.

The identity registry, defined in `backend/identity/registry.py`, manages a list of known users and provides a fallback guest profile. `backend/identity/resolver.py` is responsible for looking up the active user based on incoming requests, while `backend/nodes/identity/resolve_identity.py` integrates this resolved identity into the LangGraph state.

This meticulous approach to identity resolution is vital because:

*   **Trusted Routing**: All subsequent routing decisions within the graph rely on a verified and trusted identity object.
*   **Partitioned Memory**: Memory must be strictly partitioned by user to maintain privacy and relevance.
*   **Secure Collection Access**: MongoDB collection access must never be circumvented by raw, unvalidated user input.
*   **Consistent Workflows**: Document workflows and other multi-step processes require a consistent user and conversation context for accurate operation.

### 3. Scope Building and Authorization

Following identity resolution, the system proceeds to **scope building and authorization**:

*   **Scope Conversion**: `backend/nodes/identity/build_scope.py` transforms the resolved user identity into a comprehensive authorization scope. This scope explicitly lists the MongoDB collections and project metadata that the user is permitted to access.
*   **Access Verification**: `backend/nodes/auth/authorize_request.py` then rigorously checks whether any planned MongoDB operation is permitted by the newly constructed authorization scope.
*   **Denial Handling**: If a request is found to be unauthorized, `backend/nodes/auth/access_denied.py` generates and returns a clear denial message, at which point the current graph execution path is terminated to prevent unauthorized actions.

This layer of security is paramount, ensuring that:

*   **No Bypass**: MongoDB queries are never allowed to bypass the established scope checks.
*   **Separation of Concerns**: Identity data and access control policies are kept distinctly separate, promoting a cleaner and more secure architecture.

### 4. Memory Management

The memory management system, orchestrated by `backend/memory_graph.py`, is a crucial component for enabling long-term conversational memory. It involves several specialized nodes within `backend/nodes/memory/`:

*   **Memory Extraction** (`memory_extraction.py`): This node is responsible for analyzing recent user messages and extracting potential candidate memories that might be valuable for future interactions.
*   **Memory Review** (`review_memory_node.py`): Extracted candidates are then reviewed for their usefulness, relevance, and durability to ensure that only high-quality memories are stored.
*   **Memory Storage** (`memory_storage.py`, `store_memory.py`): Approved memories are then stored persistently, often leveraging `PostgresStore` as configured during application startup.
*   **Memory Retrieval** (`memory_retrieval.py`, `retrieve_memory.py`): When a new conversation turn begins, this node is responsible for efficiently retrieving relevant memories to provide context to the LLM.
*   **Memory Auditing and Cleanup** (`audit_memory_node.py`, `memory_cleanup.py`, `delete_memory.py`, `memory_dedupe.py`): Periodically, the memory store is audited to identify and remove stale, duplicate, or conflicting entries, maintaining a clean and efficient memory base.
*   **Memory Worker Service** (`memory_worker_service.py`, `memory_worker.py`): Background workers handle asynchronous memory operations, ensuring that memory processing doesn't block the main conversational flow.
*   **Memory Utilities** (`memory_utils.py`, `memory_graph_nodes.py`): Provide common utilities and graph node definitions specific to memory operations.

This comprehensive memory system allows the assistant to maintain context across prolonged interactions and provide more personalized and informed responses.

### 5. Chat Node

The `backend/nodes/chat/chat_node.py` is the core component responsible for handling the actual conversational logic. Once the request is routed to the chat path, this node:

*   Receives the user's message, along with the resolved identity and retrieved memories.
*   Interacts with the underlying Language Model (LLM), often guided by prompts loaded from `backend/prompts/chat_system.txt`.
*   Generates a coherent and contextually relevant response based on the conversation history and retrieved information.

### 6. MongoDB Engine and Safe Querying

The `backend/nodes/mongo_engine/` directory is dedicated to providing a secure and structured interface for MongoDB interactions, crucial for safely accessing and manipulating data:

*   **Engine** (`engine.py`): Provides the foundational logic for interacting with MongoDB.
*   **Mongo Nodes** (`mongo_nodes.py`): Defines LangGraph nodes that encapsulate specific MongoDB operations, integrating them seamlessly into the conversational flow.
*   **Planner** (`planner.py`): Utilizes LLM capabilities (often guided by `backend/prompts/mongo_planner.txt`) to generate safe and validated MongoDB queries based on user intent, preventing direct arbitrary query execution.
*   **Safety** (`safety.py`): Implements additional checks and validations to ensure that generated MongoDB queries adhere to security policies and data integrity rules.
*   **Schema Management** (`schema.py`, `schema_cache.py`): Manages and caches MongoDB schemas, allowing the system to understand the structure of data and validate operations against it.

This approach ensures that user requests for data from MongoDB are translated into safe, validated, and authorized queries, protecting the database from malicious or erroneous operations.

### 7. Document Workflows

The platform supports sophisticated document request workflows, primarily managed by components within `backend/nodes/email/` and `backend/workers/`:

*   **Document Generator** (`document_generator.py`): Responsible for creating or preparing documents based on specific templates or data.
*   **Document Request Node** (`document_request_node.py`): A LangGraph node that initiates and manages the lifecycle of a document request within the conversational flow.
*   **Document Sender** (`document_sender.py`): Handles the actual sending of generated documents, typically via email or other communication channels.
*   **Document Status Node** (`document_status_node.py`): Provides updates on the status of a document request, allowing users to track its progress.
*   **Document Worker** (`document_worker.py`, also in `backend/workers/`): A background worker that processes document-related tasks asynchronously, such as generating large documents or sending emails, without blocking the main API thread.

This structured workflow ensures that document-related requests are handled efficiently and reliably.

### 8. Worker Processes

Asynchronous worker processes are critical for offloading long-running or resource-intensive tasks from the main API, improving responsiveness and scalability:

*   **`backend/start_worker.py`**: This script is typically used to launch background workers. For instance, as seen in the provided snippet, it can start the `document_worker.py` to handle document request processing.
*   **`backend/workers/broker.py`**: Manages the queuing and distribution of tasks to various worker processes.
*   **`backend/workers/document_worker.py`**: A specialized worker for processing document-related tasks, as described above.
*   **`backend/nodes/memory/memory_worker.py`**: A worker dedicated to memory processing tasks (e.g., auditing, cleanup) which can be started via `backend/main.py` for CLI testing or as a background service.

These workers ensure that the API remains responsive for real-time chat interactions while complex operations are handled in the background.

## Running the Backend

To run the backend, first ensure all dependencies are installed (refer to `backend/requirements.txt`). Then, set up your environment variables (e.g., `DATABASE_URL`).

The main FastAPI application can be started using Uvicorn:
```bash
uvicorn app:app --reload
```

For interactive testing of chat interactions and memory operations, you can use `backend/main.py`:
```bash
python -m backend.main
```

To start a background worker, for example, the document worker:
```bash
python -m backend.start_worker
```
This comprehensive structure allows for a highly modular, observable, and scalable intelligent assistant platform.

* authorization should happen before execution, not after

### 4. Memory retrieval

Memory retrieval happens before the final response is generated so the assistant can answer with user context.

The retrieval logic in `backend/nodes/memory/retrieve_memory.py` works as follows:

1. Find the latest human message in the current state.
2. Search the `("memories", user_id)` namespace in the shared PostgreSQL store.
3. Try a semantic search using the latest message text.
4. Fall back to a plain namespace search if search fails or the message is empty.
5. Remove expired memories.
6. Rank the remaining memories using importance, confidence, access count, and recency.
7. Keep only the top memories.
8. Mark retrieved memories as accessed so their usage metadata stays current.
9. Return a memory payload that the chat node can inject into the prompt.

Why this is done:

* the assistant should prefer durable user facts over raw conversation history
* expired memories should not influence current responses
* access tracking helps the system learn which memories are useful
* ranking keeps prompt context compact and high-signal

The memory context that reaches the chat model is intentionally filtered. Only stronger memories are included, and duplicates are removed so the prompt does not become noisy.

### 5. Chat generation

The chat node in `backend/nodes/chat/chat_node.py` builds a prompt from:

* a system message
* the user’s recent messages
* the formatted memory context

It then calls the configured LLM and returns the assistant response.

Why this is done:

* memory should be helpful, not overwhelming
* the prompt should keep recent conversational context
* the assistant should answer naturally without exposing internal memory machinery

### 6. Conversation persistence

`backend/app.py` stores conversation history in the shared PostgreSQL store. It uses separate namespaces for:

* conversations
* messages

Each conversation record stores:

* conversation ID
* user ID
* title
* created timestamp
* updated timestamp

Each message record stores:

* message ID
* role
* content
* creation timestamps

This design keeps chat history structured and searchable instead of storing everything in one blob.

### 7. Background post-processing

After the assistant returns a response, the API starts background post-processing. That background work does two things:

* persists the user and assistant messages
* triggers memory extraction from the recent turn history

This is intentionally asynchronous so the user does not wait for memory cleanup or title generation before seeing the response.

### 8. Memory extraction and storage

The memory lifecycle is managed by `backend/memory_graph.py` and the nodes under `backend/nodes/memory/`.

The flow works like this:

1. `update_memory_node` inspects the recent human messages.
2. It filters out commands, trivial messages, and unsupported content.
3. It extracts candidate memories with a model-backed extractor.
4. It also uses a fallback rule-based extractor for simple explicit facts.
5. `review_memory_graph_node` sends each candidate through `review_memory_node`.
6. `review_memory_node` decides whether the candidate is durable enough to keep.
7. `store_memory_graph_node` sends approved memories to `store_memory_node`.
8. `store_memory_node` validates the category, checks for duplicates, handles single-value memory replacement, assigns expiry data, and writes the memory record.
9. `audit_memory_graph_node` runs `audit_memory_node` to clean expired, stale, duplicate, or conflicting records.

Why this is done:

* memory should be durable, not just extracted
* explicit review avoids storing low-value content
* duplicate detection prevents prompt pollution and storage drift
* single-value attributes like name or location should be replaced cleanly
* audits keep the memory store healthy over time

### 9. Memory data model

Memory records are organized with fields such as:

* `content`
* `category`
* `attribute`
* `scope`
* `importance`
* `confidence`
* `reason`
* `created_at`
* `updated_at`
* `expires_at`
* `access_count`
* `last_accessed`

The category controls retention policy and limits. The storage code in `backend/nodes/memory/store_memory.py` defines:

* TTL values for categories
* per-category memory limits
* special handling for single-value attributes
* eviction behavior when category limits are exceeded

This is useful because not all memories should live equally long:

* identity facts tend to last longer
* projects and goals can expire sooner
* fact memories may be replaced when fresher versions appear

### 10. Document request workflow

Document requests are handled through the email/document nodes and a separate MongoDB database for queued jobs.

The flow works like this:

1. The user sends a document request message.
2. `document_request_node` validates that the request is not empty and is long enough.
3. The node checks how many active requests already exist for the user.
4. If the limit is not exceeded, a request ID is generated.
5. A document request record is inserted into the request collection.
6. The request is marked as `queued`.
7. A background worker is triggered with the request ID.
8. `document_status_node` can later look up the request by explicit ID or by the user’s latest request.

The stored request record usually includes:

* request ID
* request type
* channel
* user ID
* conversation ID
* status
* timestamps for created, started, and completed
* error information
* payload with the original query

Why this is done:

* document work may be slow and should not block chat
* queued jobs need durable state for later status checks
* the user needs a request ID for tracking
* request throttling avoids flooding the queue

### 11. Document worker processing

The document worker in `backend/nodes/email/document_worker.py` claims the next queued request, marks it as processing, performs the request work, and then marks it completed or failed.

That worker exists so document jobs can run outside the request/response cycle.

Why this is done:

* long-running tasks should not block the API
* queue state must survive process restarts
* failure status should be stored centrally
* users need consistent status updates regardless of worker timing

### 12. Mongo query workflow

Mongo access is designed as a safe, staged workflow:

1. `command_router` detects whether the message is a Mongo request.
2. `planner_node` turns the natural-language request into a structured query plan.
3. `authorize_request` checks whether the collection is permitted.
4. `executor_node` runs the validated plan.
5. The result returns to the user through the graph.

The Mongo stack also includes:

* schema discovery
* schema caching
* safety validation
* query planning
* result formatting

Why this is done:

* natural-language requests need translation into safe database operations
* query planning should know the database schema
* safety checks prevent unsupported or risky operations
* caching reduces repeated schema inspection

### 13. Catalog workflow

`backend/nodes/catalog/catalog.py` reads from the cached `item_library` collection and performs lightweight scoring to find relevant items. The output is formatted into a concise assistant response.

Why this is done:

* catalog search should be fast
* the assistant should stay grounded in actual catalog data
* the response should avoid hallucinated product details

### 14. Observability, traces, and logging

Observability is handled by the modules under `backend/observability/`.

The backend uses:

* request logging in `backend/app.py`
* trace context enrichment through `add_log`
* OpenTelemetry instrumentation in `backend/observability/telemetry.py`
* timing helpers in `backend/observability/utils.py`

The API logs request method, path, status, and elapsed time. It also records trace-aware metadata so logs can be correlated with spans.

The debug endpoint `/debug/status` also checks whether:

* the API is running
* the graph is attached
* the store is attached
* `DATABASE_URL` is configured
* Ollama is responding on its local tags endpoint

Why this is done:

* production systems need visibility into latency and failures
* traces make it easier to follow a request across the graph
* debug endpoints reduce guesswork during deployment

## Databases And Storage

The backend uses different data stores for different jobs.

### PostgreSQL

Used for:

* LangGraph persistence
* checkpointing
* conversation storage
* memory storage
* message history

The code uses `PostgresStore` and `PostgresSaver` with `DATABASE_URL`.

Why PostgreSQL is a good fit here:

* it provides durable shared persistence
* it fits graph checkpoints and searchable namespaces well
* it supports structured record storage for conversations and memories

### MongoDB

Used for:

* catalog data
* document request storage
* schema discovery
* query planning support

The API opens:

* one Mongo connection for the main catalog database using `MONGO_URI` and `DB_NAME`
* one Mongo connection for document request jobs using `REQUESTS_MONGO_URI` and `REQUESTS_DB_NAME`

Why MongoDB is used here:

* catalog and request payloads are document-shaped
* schema discovery supports the Mongo engine
* document queues benefit from flexible records

### Why separate databases

The backend intentionally separates concerns:

* PostgreSQL handles persistence, checkpoints, and memory/history
* MongoDB handles document-oriented operational data and catalog access
* request queues stay isolated from conversational memory

That separation reduces accidental coupling and makes each workflow easier to tune.

## API Endpoints

### Health and debug

* `GET /` returns the service name and online status.
* `GET /health` returns a basic health payload.
* `GET /cors-test` checks browser-facing CORS behavior.
* `GET /debug/status` reports the state of API, graph, store, database config, and Ollama connectivity.
* `GET /debug/logs` returns the in-memory request log buffer.

### Conversations

* `POST /conversations` creates a conversation record.
* `GET /conversations/{user_id}` lists conversations for a user.
* `GET /history/{user_id}/{conversation_id}` returns message history for one conversation.
* `DELETE /conversations/{user_id}/{conversation_id}` deletes a conversation and its messages.

### Chat

* `POST /chat` sends a message through the LangGraph workflow.

This endpoint is rate-limited to `30/minute`.

### Memories

* `GET /memories/{user_id}` returns all stored memories for a user.
* `GET /profile/{user_id}` returns only user-scope memories.
* `GET /memory/search?user_id=...&query=...` searches memories semantically.
* `GET /stats/{user_id}` returns memory counts by scope.
* `DELETE /memories/{user_id}` deletes all memories for a user.

## Routing Logic

Routing is handled by `backend/nodes/router/command_router.py`. It inspects the latest user message and assigns a route:

* `/find` routes to Mongo
* `/catalog` routes to catalog search
* `/request` routes to document creation
* `/status` routes to document status lookup
* everything else routes to chat

Why this is done:

* one entrypoint keeps the assistant simple for the frontend
* command routing avoids unnecessary model calls
* feature-specific branches can evolve independently

## Why The Design Is Structured This Way

The architecture tries to balance flexibility with safety.

* LangGraph is used because the backend has branching workflows, not just a single chat loop.
* PostgreSQL is used for persistent state because the system needs stable storage across conversations and memory updates.
* MongoDB is used where document-oriented records and schema discovery are useful.
* Background workers are used for memory extraction and document processing because those tasks do not belong in the synchronous chat response path.
* Tracing and logging are built in because graph-driven systems are difficult to debug without visibility.

## How It Can Be Improved

The backend is already modular, but it could be improved further in a few ways:

* add richer automated tests for graph branches and memory retention rules
* make document worker acknowledgements and retries more explicit
* add persistent job metrics and queue depth monitoring
* move more configuration into a typed settings layer
* add conversation summarization so long histories do not grow unbounded
* add stronger deduplication and conflict resolution for memory records
* add structured API documentation examples for each endpoint
* add role-based policy objects instead of relying only on collection allow-lists
* separate debug-only helpers from production routes more clearly
* add a proper deployment diagram and runtime topology diagram

## Tech Stack

| Layer | Technology |
| --- | --- |
| API | FastAPI |
| Workflow Orchestration | LangGraph |
| Primary Persistence | PostgreSQL |
| Document/Data Store | MongoDB |
| Memory Retrieval | LangGraph store search |
| Background Processing | Python threads and worker loops |
| Validation | Pydantic |
| Tracing | OpenTelemetry |
| Rate Limiting | SlowAPI |
| LLM Runtime | LangChain-compatible model interfaces |
| CLI Testing | Python terminal runner |

## Configuration

Expected environment values include:

* `DATABASE_URL` for PostgreSQL persistence
* `MONGO_URI` and `DB_NAME` for catalog data
* `REQUESTS_MONGO_URI` and `REQUESTS_DB_NAME` for document request storage
* `OLLAMA_MODEL` for the chat node model selection
* `OTEL_ENABLED` and related telemetry variables if tracing is enabled

The repository’s `venv` directory is intentionally excluded from documentation.

## Key Backend Files

### `backend/app.py`

Main HTTP application, lifecycle manager, logging layer, persistence bootstrap, and endpoint registry.

### `backend/graph.py`

Main LangGraph definition for identity, scope, retrieval, routing, Mongo, catalog, chat, and document flows.

### `backend/memory_graph.py`

Memory lifecycle graph used to review, store, audit, and render the memory workflow.

### `backend/nodes/`

Business logic nodes for chat, memory, identity, authorization, catalog search, Mongo planning, and document workflows.

### `backend/observability/`

Tracing and timing helpers used to observe request latency and graph execution.

### `backend/workers/`

Background processing support for document jobs and worker smoke tests.

## Summary

This backend is not just a chat API. It is a workflow engine for:

* persistent conversations
* long-term memory management
* safe MongoDB access
* identity-aware authorization
* queued document processing
* request tracing and operational visibility

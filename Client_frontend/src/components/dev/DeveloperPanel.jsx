/* Module: DeveloperPanel.jsx. Contains frontend logic. */

import { useEffect, useState } from "react";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Database,
  Search,
  Trash2,
  RefreshCcw,
  XCircle,
} from "lucide-react";
import {
  deleteMemories,
  getApiUrl,
  getBackendHealth,
  getDebugLogs,
  getDebugStatus,
  getMemoryStats,
  listMemories,
  searchMemories,
} from "../../services/chatApi";

/* Statuspill. */
function StatusPill({
  running,
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 border px-2 py-1 text-xs ${
        running
          ? "border-[#3bbf8f] bg-[#0a2a25] text-[#bcf7dc]"
          : "border-[#ef7d7d] bg-[#321118] text-[#ffd3d3]"
      }`}
    >
      {running ? (
        <CheckCircle2 size={13} />
      ) : (
        <XCircle size={13} />
      )}
      {running ? "Running" : "Not running"}
    </span>
  );
}

/* Formatmeta. */
function formatMeta(meta = {}) {
  const entries = Object.entries(meta);

  if (!entries.length) return "";

  return entries
    .map(([key, value]) => `${key}=${value}`)
    .join("  ");
}

/* Developerpanel. */
export default function DeveloperPanel({
  user,
  clientLogs,
}) {
  const [status, setStatus] = useState(null);
  const [health, setHealth] = useState(null);
  const [backendLogs, setBackendLogs] = useState([]);
  const [memories, setMemories] = useState([]);
  const [memoryStats, setMemoryStats] = useState(null);
  const [memoryQuery, setMemoryQuery] = useState("");
  const [memoryError, setMemoryError] = useState("");
  const [memoryLoading, setMemoryLoading] =
    useState(false);
  const [confirmReset, setConfirmReset] =
    useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [lastChecked, setLastChecked] = useState("");

  /* Refresh. */
  const refresh = async () => {
    setLoading(true);
    setError("");
    setLastChecked(
      new Date().toLocaleTimeString()
    );

    try {
      const [healthData, statusData, logsData] =
        await Promise.all([
          getBackendHealth(),
          getDebugStatus(),
          getDebugLogs(),
        ]);

      setHealth(healthData);
      setStatus(statusData);
      setBackendLogs(logsData.logs || []);
      setLastChecked(
        new Date().toLocaleTimeString()
      );
    } catch (err) {
      setHealth(null);
      setStatus(null);
      setBackendLogs([]);
      setError(
        err instanceof Error
          ? err.message
          : "Unable to reach backend"
      );
    } finally {
      setLoading(false);
    }
  };

  /* Refreshmemories. */
  const refreshMemories = async () => {
    setMemoryLoading(true);
    setMemoryError("");

    try {
      const [memoryData, statsData] =
        await Promise.all([
          listMemories(user.id),
          getMemoryStats(user.id),
        ]);

      setMemories(memoryData.memories || []);
      setMemoryStats(statsData);
      setConfirmReset(false);
    } catch (err) {
      setMemories([]);
      setMemoryStats(null);
      setMemoryError(
        err instanceof Error
          ? err.message
          : "Unable to load memories"
      );
    } finally {
      setMemoryLoading(false);
    }
  };

  /* Handlesearchmemories. */
  const handleSearchMemories = async () => {
    const query = memoryQuery.trim();

    if (!query) {
      refreshMemories();
      return;
    }

    setMemoryLoading(true);
    setMemoryError("");

    try {
      const data = await searchMemories(
        user.id,
        query
      );

      setMemories(data.results || []);
    } catch (err) {
      setMemoryError(
        err instanceof Error
          ? err.message
          : "Unable to search memories"
      );
    } finally {
      setMemoryLoading(false);
    }
  };

  /* Handledeletememories. */
  const handleDeleteMemories = async () => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }

    setMemoryLoading(true);
    setMemoryError("");

    try {
      await deleteMemories(user.id);
      setMemories([]);
      setMemoryStats({
        total_memories: 0,
        user_memories: 0,
        assistant_memories: 0,
      });
      setConfirmReset(false);
    } catch (err) {
      setMemoryError(
        err instanceof Error
          ? err.message
          : "Unable to delete memories"
      );
    } finally {
      setMemoryLoading(false);
    }
  };

  useEffect(() => {
    refresh();
    refreshMemories();

    const timer = window.setInterval(
      refresh,
      5000
    );

    return () => window.clearInterval(timer);
  }, [user.id]);

  const services = status?.services || {};

  return (
    <aside className="h-full overflow-y-auto border-l border-[#1d3554] bg-[#07111f] p-4 text-sm lg:w-96">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-[#8fb3d4]">
            Developer Mode
          </p>
          <h2 className="mt-1 text-lg font-semibold text-[#f5fbff]">
            Runtime Monitor
          </h2>
        </div>

        <button
          onClick={refresh}
          disabled={loading}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-[#254266] bg-[#0b1830] text-[#eaf6ff] transition hover:border-[#7dd3fc] disabled:opacity-50"
          title="Refresh"
        >
          <RefreshCcw
            size={16}
            className={
              loading ? "animate-spin" : ""
            }
          />
        </button>
      </div>

      <div className="space-y-4">
        <section className="border border-[#1d3554] bg-[#0b1830] p-3">
          <div className="mb-3 flex items-center justify-between gap-3">
            <span className="flex items-center gap-2 font-medium text-[#f5fbff]">
              <Activity size={16} />
              Backend
            </span>
            <StatusPill running={Boolean(health)} />
          </div>

          <div className="space-y-1 text-[#9bb8d3]">
            <p>URL: {getApiUrl()}</p>
            <p>
              Health:{" "}
              {health?.status || "unreachable"}
            </p>
            <p>
              Last check:{" "}
              {lastChecked || "never"}
            </p>
          </div>

          {error && (
            <div className="mt-3 flex gap-2 border border-[#ef7d7d] bg-[#321118] p-3 text-[#ffd3d3]">
              <AlertTriangle
                size={16}
                className="mt-0.5 shrink-0"
              />
              <span>{error}</span>
            </div>
          )}
        </section>

        <section className="border border-[#1d3554] bg-[#0b1830] p-3">
          <h3 className="mb-3 font-medium text-[#f5fbff]">
            Services
          </h3>

          <div className="space-y-2">
            {Object.entries(services).map(
              ([name, service]) => (
                <div
                  key={name}
                  className="border border-[#162945] bg-[#07111f] p-3"
                >
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <span className="font-mono text-[#38bdf8]">
                      {name}
                    </span>
                    <StatusPill
                      running={service.running}
                    />
                  </div>
                  <p className="text-xs text-[#8fb3d4]">
                    {service.detail}
                  </p>
                </div>
              )
            )}

            {!Object.keys(services).length && (
              <p className="text-[#8fb3d4]">
                No service data yet.
              </p>
            )}
          </div>
        </section>

        <section className="border border-[#1d3554] bg-[#0b1830] p-3">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h3 className="flex items-center gap-2 font-medium text-[#f5fbff]">
              <Database size={16} />
              Memories
            </h3>

            <button
              onClick={refreshMemories}
              disabled={memoryLoading}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#254266] bg-[#07111f] text-[#eaf6ff] transition hover:border-[#7dd3fc] disabled:opacity-50"
              title="Refresh memories"
            >
              <RefreshCcw
                size={14}
                className={
                  memoryLoading
                    ? "animate-spin"
                    : ""
                }
              />
            </button>
          </div>

          <div className="mb-3 grid grid-cols-3 gap-2 text-xs">
            <div className="border border-[#162945] bg-[#07111f] p-2">
              <p className="text-[#8fb3d4]">
                Total
              </p>
              <p className="mt-1 text-lg font-semibold text-[#f5fbff]">
                {memoryStats?.total_memories ?? 0}
              </p>
            </div>
            <div className="border border-[#162945] bg-[#07111f] p-2">
              <p className="text-[#8fb3d4]">
                User
              </p>
              <p className="mt-1 text-lg font-semibold text-[#f5fbff]">
                {memoryStats?.user_memories ?? 0}
              </p>
            </div>
            <div className="border border-[#162945] bg-[#07111f] p-2">
              <p className="text-[#8fb3d4]">
                Assistant
              </p>
              <p className="mt-1 text-lg font-semibold text-[#f5fbff]">
                {memoryStats?.assistant_memories ??
                  0}
              </p>
            </div>
          </div>

          <div className="mb-3 flex gap-2">
            <input
              value={memoryQuery}
              onChange={(event) =>
                setMemoryQuery(
                  event.target.value
                )
              }
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  handleSearchMemories();
                }
              }}
              placeholder="Search memories..."
              className="min-w-0 flex-1 border border-[#254266] bg-[#07111f] px-3 py-2 text-[#f5fbff] outline-none placeholder:text-[#5f7895]"
            />

            <button
              onClick={handleSearchMemories}
              disabled={memoryLoading}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#38bdf8] bg-[#38bdf8] text-[#07111f] transition hover:bg-[#7dd3fc] disabled:opacity-50"
              title="Search memories"
            >
              <Search size={15} />
            </button>
          </div>

          <div className="mb-3 flex gap-2">
            <button
              onClick={handleDeleteMemories}
              disabled={memoryLoading}
              className={`flex flex-1 items-center justify-center gap-2 rounded-full border px-3 py-2 font-medium transition disabled:opacity-50 ${
                confirmReset
                  ? "border-[#ef7d7d] bg-[#ef7d7d] text-[#07111f]"
                  : "border-[#ef7d7d] bg-[#321118] text-[#ffd3d3] hover:bg-[#4a1720]"
              }`}
            >
              <Trash2 size={15} />
              {confirmReset
                ? "Confirm Reset"
                : "Reset Memories"}
            </button>

            {confirmReset && (
              <button
                onClick={() =>
                  setConfirmReset(false)
                }
                className="rounded-full border border-[#254266] bg-[#07111f] px-4 py-2 text-[#eaf6ff] transition hover:border-[#7dd3fc]"
              >
                Cancel
              </button>
            )}
          </div>

          {memoryError && (
            <div className="mb-3 flex gap-2 border border-[#ef7d7d] bg-[#321118] p-3 text-xs text-[#ffd3d3]">
              <AlertTriangle
                size={15}
                className="mt-0.5 shrink-0"
              />
              <span>{memoryError}</span>
            </div>
          )}

          <div className="max-h-72 space-y-2 overflow-y-auto">
            {memories.map((memory) => (
              <div
                key={memory.key}
                className="border border-[#162945] bg-[#020617] p-3"
              >
                <div className="mb-2 flex flex-wrap gap-2 text-xs">
                  <span className="border border-[#254266] px-2 py-1 font-mono text-[#38bdf8]">
                    {memory.scope || "unknown"}
                  </span>
                  <span className="border border-[#254266] px-2 py-1 text-[#9bb8d3]">
                    {memory.memory_type ||
                      "unknown"}
                  </span>
                </div>

                <p className="text-[#eaf6ff]">
                  {memory.content ||
                    "(empty memory)"}
                </p>

                <p className="mt-2 break-all font-mono text-xs text-[#5f7895]">
                  {memory.key}
                </p>
              </div>
            ))}

            {!memories.length && (
              <p className="text-[#8fb3d4]">
                No memories stored for {user.id}.
              </p>
            )}
          </div>
        </section>

        <section className="border border-[#1d3554] bg-[#0b1830] p-3">
          <h3 className="mb-3 font-medium text-[#f5fbff]">
            Backend Logs
          </h3>

          <div className="max-h-60 space-y-2 overflow-y-auto font-mono text-xs">
            {backendLogs.map((log, index) => (
              <div
                key={`${log.time}-${index}`}
                className="border border-[#162945] bg-[#020617] p-2"
              >
                <p className="text-[#38bdf8]">
                  [{log.time}] {log.level}:{" "}
                  {log.message}
                </p>
                <p className="mt-1 text-[#8fb3d4]">
                  {formatMeta(log.meta)}
                </p>
              </div>
            ))}

            {!backendLogs.length && (
              <p className="text-[#8fb3d4]">
                No backend logs yet.
              </p>
            )}
          </div>
        </section>

        <section className="border border-[#1d3554] bg-[#0b1830] p-3">
          <h3 className="mb-3 font-medium text-[#f5fbff]">
            Frontend Events
          </h3>

          <div className="max-h-52 space-y-2 overflow-y-auto font-mono text-xs">
            {clientLogs.map((log, index) => (
              <div
                key={`${log.time}-${index}`}
                className="border border-[#162945] bg-[#020617] p-2"
              >
                <p
                  className={
                    log.level === "error"
                      ? "text-[#ffd3d3]"
                      : "text-[#38bdf8]"
                  }
                >
                  [{log.time}] {log.level}:{" "}
                  {log.message}
                </p>
                <p className="mt-1 text-[#8fb3d4]">
                  {formatMeta(log.meta)}
                </p>
              </div>
            ))}

            {!clientLogs.length && (
              <p className="text-[#8fb3d4]">
                No frontend events yet.
              </p>
            )}
          </div>
        </section>
      </div>
    </aside>
  );
}

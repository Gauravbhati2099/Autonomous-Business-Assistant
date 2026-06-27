import { useState } from "react";
import { 
  Activity, 
  Server, 
  Database, 
  Zap,
  Clock,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  RefreshCw
} from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from "recharts";

export function SystemMonitoring() {
  const [selectedTimeRange, setSelectedTimeRange] = useState("1h");

  const latencyData = [
    { time: "10:00", api: 45, postgres: 12, mongo: 8, langgraph: 230, llm: 1200 },
    { time: "10:15", api: 52, postgres: 15, mongo: 10, langgraph: 245, llm: 1350 },
    { time: "10:30", api: 48, postgres: 11, mongo: 7, langgraph: 220, llm: 1180 },
    { time: "10:45", api: 55, postgres: 18, mongo: 12, langgraph: 260, llm: 1420 },
    { time: "11:00", api: 43, postgres: 10, mongo: 6, langgraph: 210, llm: 1100 },
  ];

  const throughputData = [
    { time: "10:00", requests: 145, errors: 2 },
    { time: "10:15", requests: 178, errors: 1 },
    { time: "10:30", requests: 192, errors: 3 },
    { time: "10:45", requests: 156, errors: 0 },
    { time: "11:00", requests: 203, errors: 1 },
  ];

  const services = [
    {
      name: "FastAPI",
      status: "healthy",
      uptime: "99.98%",
      latency: "45ms",
      requests: "12.4K",
      errors: "7",
      icon: Server,
      color: "text-blue-600",
    },
    {
      name: "PostgreSQL",
      status: "healthy",
      uptime: "99.99%",
      latency: "12ms",
      requests: "8.2K",
      errors: "0",
      icon: Database,
      color: "text-green-600",
    },
    {
      name: "MongoDB",
      status: "healthy",
      uptime: "99.97%",
      latency: "8ms",
      requests: "5.1K",
      errors: "2",
      icon: Database,
      color: "text-green-600",
    },
    {
      name: "LangGraph",
      status: "healthy",
      uptime: "99.95%",
      latency: "230ms",
      requests: "3.8K",
      errors: "5",
      icon: Zap,
      color: "text-purple-600",
    },
    {
      name: "Ollama LLM",
      status: "healthy",
      uptime: "99.92%",
      latency: "1.2s",
      requests: "2.9K",
      errors: "12",
      icon: Zap,
      color: "text-orange-600",
    },
  ];

  const recentLogs = [
    {
      id: "1",
      level: "info",
      service: "FastAPI",
      message: "POST /api/chat - 200 OK - 245ms",
      timestamp: new Date("2026-06-24T11:05:23"),
    },
    {
      id: "2",
      level: "info",
      service: "LangGraph",
      message: "Graph execution completed successfully",
      timestamp: new Date("2026-06-24T11:05:20"),
    },
    {
      id: "3",
      level: "warn",
      service: "MongoDB",
      message: "Slow query detected: catalog.find() - 89ms",
      timestamp: new Date("2026-06-24T11:04:15"),
    },
    {
      id: "4",
      level: "info",
      service: "PostgreSQL",
      message: "Memory stored: user_12345 - identity category",
      timestamp: new Date("2026-06-24T11:03:47"),
    },
    {
      id: "5",
      level: "error",
      service: "DocumentWorker",
      message: "Failed to generate document: Template not found",
      timestamp: new Date("2026-06-24T11:02:30"),
    },
    {
      id: "6",
      level: "info",
      service: "FastAPI",
      message: "GET /api/conversations/list - 200 OK - 34ms",
      timestamp: new Date("2026-06-24T11:01:15"),
    },
  ];

  const healthChecks = [
    { endpoint: "/health", status: "passing", latency: "3ms" },
    { endpoint: "/debug/status", status: "passing", latency: "12ms" },
    { endpoint: "/api/chat", status: "passing", latency: "45ms" },
    { endpoint: "/api/conversations", status: "passing", latency: "18ms" },
  ];

  const getLevelColor = (level: string) => {
    switch (level) {
      case "error":
        return "bg-red-100 text-red-700 border-red-200";
      case "warn":
        return "bg-yellow-100 text-yellow-700 border-yellow-200";
      case "info":
        return "bg-blue-100 text-blue-700 border-blue-200";
      default:
        return "bg-gray-100 text-gray-700 border-gray-200";
    }
  };

  const getLevelIcon = (level: string) => {
    switch (level) {
      case "error":
        return <AlertTriangle className="w-4 h-4" />;
      case "warn":
        return <AlertTriangle className="w-4 h-4" />;
      case "info":
        return <CheckCircle2 className="w-4 h-4" />;
      default:
        return <Activity className="w-4 h-4" />;
    }
  };

  return (
    <div className="flex flex-col h-full bg-gray-50 dark:bg-gray-950 overflow-y-auto">
      {/* Header */}
      <div className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 px-6 py-6 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">System Monitoring</h1>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                Real-time observability, telemetry, and health checks
              </p>
            </div>
            <div className="flex items-center gap-3">
              <select
                value={selectedTimeRange}
                onChange={(e) => setSelectedTimeRange(e.target.value)}
                className="px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="1h">Last Hour</option>
                <option value="6h">Last 6 Hours</option>
                <option value="24h">Last 24 Hours</option>
                <option value="7d">Last 7 Days</option>
              </select>
              <button className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                <RefreshCw className="w-5 h-5 text-gray-600" />
              </button>
            </div>
          </div>

          {/* Overall Status */}
          <div className="flex items-center gap-4 p-4 bg-green-50 border border-green-200 rounded-lg">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm font-semibold text-green-900">All Systems Operational</span>
            </div>
            <div className="h-4 w-px bg-green-300"></div>
            <span className="text-sm text-green-700">
              5/5 services healthy • 0 critical alerts • Last incident: 14 days ago
            </span>
          </div>
        </div>
      </div>

      <div className="p-6">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Service Status Grid */}
          <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Service Health</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {services.map((service) => {
                const Icon = service.icon;
                return (
                  <div
                    key={service.name}
                    className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-5 hover:shadow-lg transition-shadow"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-gray-50 rounded-lg">
                          <Icon className={`w-6 h-6 ${service.color}`} />
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-900 dark:text-gray-100">{service.name}</h3>
                          <div className="flex items-center gap-2 mt-1">
                            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                            <span className="text-xs text-gray-600 dark:text-gray-400">{service.status}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <p className="text-xs text-gray-600 dark:text-gray-400">Uptime</p>
                        <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">{service.uptime}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-600 dark:text-gray-400">Latency</p>
                        <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">{service.latency}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-600 dark:text-gray-400">Requests</p>
                        <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">{service.requests}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-600 dark:text-gray-400">Errors</p>
                        <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">{service.errors}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Latency Chart */}
            <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Service Latency</h3>
                <Clock className="w-5 h-5 text-gray-400" />
              </div>
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={latencyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="time" stroke="#6b7280" style={{ fontSize: "12px" }} />
                  <YAxis stroke="#6b7280" style={{ fontSize: "12px" }} />
                  <Tooltip />
                  <Line key="api" type="monotone" dataKey="api" stroke="#3b82f6" strokeWidth={2} name="API" />
                  <Line key="postgres" type="monotone" dataKey="postgres" stroke="#10b981" strokeWidth={2} name="PostgreSQL" />
                  <Line key="mongo" type="monotone" dataKey="mongo" stroke="#22c55e" strokeWidth={2} name="MongoDB" />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Throughput Chart */}
            <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Request Throughput</h3>
                <TrendingUp className="w-5 h-5 text-gray-400" />
              </div>
              <ResponsiveContainer width="100%" height={250}>
                <AreaChart data={throughputData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="time" stroke="#6b7280" style={{ fontSize: "12px" }} />
                  <YAxis stroke="#6b7280" style={{ fontSize: "12px" }} />
                  <Tooltip />
                  <Area key="requests" type="monotone" dataKey="requests" stroke="#8b5cf6" fill="#c4b5fd" name="Requests" />
                  <Area key="errors" type="monotone" dataKey="errors" stroke="#ef4444" fill="#fca5a5" name="Errors" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Health Checks */}
          <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Health Check Endpoints</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {healthChecks.map((check, index) => (
                <div
                  key={index}
                  className="p-4 bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-900/50 rounded-lg"
                >
                  <div className="flex items-center justify-between mb-2">
                    <code className="text-sm font-mono text-gray-900">{check.endpoint}</code>
                    <CheckCircle2 className="w-4 h-4 text-green-600" />
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-green-700 font-medium">{check.status}</span>
                    <span className="text-gray-600">{check.latency}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Logs */}
          <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Recent Logs</h3>
              <button className="text-sm text-blue-600 hover:text-blue-700">
                View all logs
              </button>
            </div>
            <div className="space-y-3">
              {recentLogs.map((log) => (
                <div
                  key={log.id}
                  className="flex items-start gap-3 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                >
                  <div className={`px-2 py-1 rounded border text-xs font-medium flex items-center gap-1 ${getLevelColor(log.level)}`}>
                    {getLevelIcon(log.level)}
                    {log.level.toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-medium text-gray-900 dark:text-gray-100">{log.service}</span>
                      <span className="text-xs text-gray-500">
                        {log.timestamp.toLocaleTimeString()}
                      </span>
                    </div>
                    <p className="text-sm text-gray-700 dark:text-gray-300 font-mono truncate">{log.message}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Telemetry Info */}
          <div className="bg-gradient-to-br from-purple-500 to-blue-600 text-white rounded-xl p-6">
            <div className="flex items-start gap-4">
              <Activity className="w-8 h-8" />
              <div className="flex-1">
                <h3 className="text-lg font-semibold mb-2">OpenTelemetry Integration</h3>
                <p className="text-sm text-purple-100 mb-4">
                  Full request tracing with context enrichment, span correlation, and distributed logging.
                  All graph nodes, database queries, and LLM calls are instrumented.
                </p>
                <div className="flex flex-wrap gap-3 text-xs">
                  <div className="px-3 py-2 bg-white/20 rounded-lg">
                    <span className="opacity-90">Traces: </span>
                    <span className="font-semibold">Enabled</span>
                  </div>
                  <div className="px-3 py-2 bg-white/20 rounded-lg">
                    <span className="opacity-90">Metrics: </span>
                    <span className="font-semibold">Enabled</span>
                  </div>
                  <div className="px-3 py-2 bg-white/20 rounded-lg">
                    <span className="opacity-90">Logs: </span>
                    <span className="font-semibold">Structured JSON</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

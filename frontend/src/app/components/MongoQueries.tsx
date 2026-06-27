import { useState } from "react";
import { Database, Play, Shield, FileCode, CheckCircle, AlertCircle, Clock, Lock } from "lucide-react";

interface QueryResult {
  id: string;
  query: string;
  collection: string;
  status: "success" | "error" | "unauthorized";
  results?: Record<string, unknown>[];
  error?: string;
  executionTime: string;
  timestamp: Date;
}

const collections = [
  { name: "users", authorized: true, schema: "User profiles and settings" },
  { name: "projects", authorized: true, schema: "Project data and metadata" },
  { name: "documents", authorized: true, schema: "Document requests and status" },
  { name: "catalog", authorized: true, schema: "Product catalog items" },
  { name: "admin_logs", authorized: false, schema: "System logs (restricted)" },
];

const exampleQueries = [
  "Find all active users",
  "Get recent projects",
  "Search catalog items",
];

const SEED_HISTORY: QueryResult[] = [
  {
    id: "1",
    query: "Find all active projects",
    collection: "projects",
    status: "success",
    results: [
      { id: "proj_1", name: "Q3 Product Launch", status: "active", owner: "Sarah Chen" },
      { id: "proj_2", name: "API Redesign", status: "active", owner: "John Doe" },
    ],
    executionTime: "45ms",
    timestamp: new Date("2026-06-24T10:30:00"),
  },
  {
    id: "2",
    query: "Get user preferences by ID",
    collection: "users",
    status: "success",
    results: [{ id: "user_123", theme: "dark", language: "en", notifications: true }],
    executionTime: "23ms",
    timestamp: new Date("2026-06-24T09:15:00"),
  },
];

export function MongoQueries() {
  const [query, setQuery] = useState("");
  const [selectedCollection, setSelectedCollection] = useState("users");
  const [isExecuting, setIsExecuting] = useState(false);
  const [queryHistory, setQueryHistory] = useState<QueryResult[]>(SEED_HISTORY);

  const handleExecute = () => {
    if (!query.trim()) return;
    setIsExecuting(true);
    setTimeout(() => {
      const newResult: QueryResult = {
        id: Date.now().toString(),
        query,
        collection: selectedCollection,
        status: "success",
        results: [
          { id: "result_1", data: "Sample result 1", timestamp: new Date().toISOString() },
          { id: "result_2", data: "Sample result 2", timestamp: new Date().toISOString() },
        ],
        executionTime: `${Math.floor(Math.random() * 100) + 20}ms`,
        timestamp: new Date(),
      };
      setQueryHistory((prev) => [newResult, ...prev]);
      setIsExecuting(false);
    }, 1200);
  };

  return (
    <div className="flex flex-col h-full bg-gray-50 dark:bg-gray-950">
      {/* Header */}
      <div className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 px-6 py-6 flex-shrink-0">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">MongoDB Query Interface</h1>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Safe, scope-validated database queries</p>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-green-50 dark:bg-green-950/40 text-green-700 dark:text-green-400 rounded-lg">
              <Shield className="w-4 h-4" />
              <span className="text-sm font-medium">Authorization Active</span>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Collection</label>
              <select
                value={selectedCollection}
                onChange={(e) => setSelectedCollection(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              >
                {collections.filter((c) => c.authorized).map((c) => (
                  <option key={c.name} value={c.name}>{c.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Natural Language Query</label>
              <textarea
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Describe what you want to query…"
                rows={4}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent resize-none"
              />
            </div>

            <div className="flex items-center justify-between flex-wrap gap-3">
              <div className="flex flex-wrap gap-2">
                {exampleQueries.map((ex) => (
                  <button
                    key={ex}
                    onClick={() => setQuery(ex)}
                    className="px-3 py-1 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-lg text-sm hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                  >
                    {ex}
                  </button>
                ))}
              </div>
              <button
                onClick={handleExecute}
                disabled={!query.trim() || isExecuting}
                className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
              >
                {isExecuting ? (
                  <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />Executing…</>
                ) : (
                  <><Play className="w-4 h-4" />Execute Query</>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Sidebar */}
            <div className="lg:col-span-1 space-y-4">
              <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-4">
                <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-3 flex items-center gap-2">
                  <Database className="w-4 h-4" />
                  Available Collections
                </h3>
                <div className="space-y-2">
                  {collections.map((c) => (
                    <div key={c.name} className={`p-3 rounded-lg border ${c.authorized ? "border-green-200 dark:border-green-900/50 bg-green-50 dark:bg-green-950/30" : "border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-950/30"}`}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium text-gray-900 dark:text-gray-100">{c.name}</span>
                        {c.authorized ? <CheckCircle className="w-4 h-4 text-green-600 dark:text-green-400" /> : <Lock className="w-4 h-4 text-red-600 dark:text-red-400" />}
                      </div>
                      <p className="text-xs text-gray-600 dark:text-gray-400">{c.schema}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-gradient-to-br from-green-500 to-green-600 text-white rounded-xl p-4">
                <Shield className="w-8 h-8 mb-3" />
                <h4 className="font-semibold mb-2">Safe Query Engine</h4>
                <p className="text-sm text-green-100">All queries go through planning, schema validation, and authorization checks</p>
              </div>
            </div>

            {/* Query History */}
            <div className="lg:col-span-3 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Query History</h2>
                <span className="text-sm text-gray-600 dark:text-gray-400">{queryHistory.length} queries</span>
              </div>

              {queryHistory.map((result) => (
                <div key={result.id} className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
                  <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-3 flex-1">
                        <div className={`p-2 rounded-lg ${result.status === "success" ? "bg-green-100 dark:bg-green-950/50" : "bg-red-100 dark:bg-red-950/50"}`}>
                          {result.status === "success"
                            ? <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
                            : <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400" />}
                        </div>
                        <div className="flex-1">
                          <p className="text-gray-900 dark:text-gray-100 font-medium">{result.query}</p>
                          <div className="flex items-center gap-3 mt-1">
                            <span className="text-xs text-gray-600 dark:text-gray-400">
                              Collection: <code className="text-blue-600 dark:text-blue-400">{result.collection}</code>
                            </span>
                            <span className="text-xs text-gray-600 dark:text-gray-400 flex items-center gap-1">
                              <Clock className="w-3 h-3" />{result.executionTime}
                            </span>
                          </div>
                        </div>
                      </div>
                      <span className="text-xs text-gray-500 dark:text-gray-500">{result.timestamp.toLocaleTimeString()}</span>
                    </div>
                  </div>

                  <div className="px-6 py-4">
                    {result.status === "success" && result.results && (
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{result.results.length} results</span>
                          <button className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 flex items-center gap-1">
                            <FileCode className="w-4 h-4" />View JSON
                          </button>
                        </div>
                        <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 overflow-x-auto">
                          <pre className="text-xs text-gray-800 dark:text-gray-300 font-mono">
                            {JSON.stringify(result.results, null, 2)}
                          </pre>
                        </div>
                      </div>
                    )}
                    {result.status === "error" && (
                      <div className="bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-lg p-4">
                        <p className="text-sm text-red-800 dark:text-red-400">{result.error}</p>
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {queryHistory.length === 0 && (
                <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-12 text-center">
                  <Database className="w-12 h-12 text-gray-300 dark:text-gray-700 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">No queries yet</h3>
                  <p className="text-gray-600 dark:text-gray-400">Execute your first query to see results here</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="bg-green-50 dark:bg-green-950/30 border-t border-green-100 dark:border-green-900/50 px-6 py-4 flex-shrink-0">
        <div className="max-w-7xl mx-auto flex items-start gap-3">
          <Shield className="w-5 h-5 text-green-600 dark:text-green-400 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-green-900 dark:text-green-300 mb-1">Query Workflow</p>
            <p className="text-xs text-green-700 dark:text-green-400">
              Natural Language → Query Planning → Schema Validation → Authorization Check → Safe Execution → Result Formatting
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

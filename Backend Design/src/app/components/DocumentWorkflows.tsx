import { useState } from "react";
import { FileText, Plus, Clock, CheckCircle, XCircle, Loader2, Send, Eye, Download } from "lucide-react";

interface DocumentRequest {
  id: string;
  type: string;
  channel: string;
  userId: string;
  conversationId: string;
  status: "queued" | "processing" | "completed" | "failed";
  query: string;
  createdAt: Date;
  startedAt?: Date;
  completedAt?: Date;
  error?: string;
}

const documentTypes = [
  { value: "report", label: "Report", description: "Detailed analysis and insights" },
  { value: "invoice", label: "Invoice", description: "Billing and payment details" },
  { value: "summary", label: "Summary", description: "Brief overview and highlights" },
  { value: "proposal", label: "Proposal", description: "Business proposals" },
];

const SEED_REQUESTS: DocumentRequest[] = [
  {
    id: "req_abc123", type: "report", channel: "email", userId: "mock-user", conversationId: "conv_xyz789",
    status: "completed", query: "Generate Q2 performance report with charts and analysis",
    createdAt: new Date("2026-06-24T09:00:00"), startedAt: new Date("2026-06-24T09:00:15"), completedAt: new Date("2026-06-24T09:03:45"),
  },
  {
    id: "req_def456", type: "invoice", channel: "email", userId: "user_67890", conversationId: "conv_abc123",
    status: "processing", query: "Create invoice for project #4521 with itemized breakdown",
    createdAt: new Date("2026-06-24T10:15:00"), startedAt: new Date("2026-06-24T10:15:20"),
  },
  {
    id: "req_ghi789", type: "summary", channel: "email", userId: "user_45612", conversationId: "conv_def456",
    status: "queued", query: "Summarize last 30 days of customer feedback",
    createdAt: new Date("2026-06-24T10:30:00"),
  },
  {
    id: "req_jkl012", type: "report", channel: "email", userId: "user_78901", conversationId: "conv_ghi789",
    status: "failed", query: "Generate system health report",
    createdAt: new Date("2026-06-24T08:45:00"), startedAt: new Date("2026-06-24T08:45:10"), completedAt: new Date("2026-06-24T08:46:00"),
    error: "Template not found: system_health_v2.docx",
  },
];

function getStatusIcon(status: string) {
  switch (status) {
    case "completed": return <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />;
    case "processing": return <Loader2 className="w-5 h-5 text-blue-600 dark:text-blue-400 animate-spin" />;
    case "queued": return <Clock className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />;
    case "failed": return <XCircle className="w-5 h-5 text-red-600 dark:text-red-400" />;
    default: return null;
  }
}

function getStatusColor(status: string) {
  switch (status) {
    case "completed": return "bg-green-100 dark:bg-green-950/50 text-green-700 dark:text-green-400 border-green-200 dark:border-green-900/50";
    case "processing": return "bg-blue-100 dark:bg-blue-950/50 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-900/50";
    case "queued": return "bg-yellow-100 dark:bg-yellow-950/50 text-yellow-700 dark:text-yellow-400 border-yellow-200 dark:border-yellow-900/50";
    case "failed": return "bg-red-100 dark:bg-red-950/50 text-red-700 dark:text-red-400 border-red-200 dark:border-red-900/50";
    default: return "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700";
  }
}

function formatDuration(start?: Date, end?: Date) {
  if (!start || !end) return "-";
  const secs = Math.floor((end.getTime() - start.getTime()) / 1000);
  const mins = Math.floor(secs / 60);
  return mins > 0 ? `${mins}m ${secs % 60}s` : `${secs}s`;
}

export function DocumentWorkflows() {
  const [isCreating, setIsCreating] = useState(false);
  const [newRequest, setNewRequest] = useState("");
  const [selectedType, setSelectedType] = useState("report");
  const [requests, setRequests] = useState<DocumentRequest[]>(SEED_REQUESTS);
  const [fieldError, setFieldError] = useState("");

  const handleCreateRequest = () => {
    setFieldError("");
    if (!newRequest.trim()) { setFieldError("Request description is required."); return; }
    if (newRequest.trim().length < 10) { setFieldError("Request must be at least 10 characters."); return; }

    setIsCreating(true);
    setTimeout(() => {
      setRequests((prev) => [{
        id: `req_${Date.now()}`, type: selectedType, channel: "email",
        userId: "mock-user", conversationId: "conv_current",
        status: "queued", query: newRequest, createdAt: new Date(),
      }, ...prev]);
      setNewRequest("");
      setIsCreating(false);
    }, 500);
  };

  const stats = [
    { label: "Total Requests", value: requests.length, icon: FileText, color: "bg-blue-500" },
    { label: "Completed", value: requests.filter((r) => r.status === "completed").length, icon: CheckCircle, color: "bg-green-500" },
    { label: "Processing", value: requests.filter((r) => r.status === "processing").length, icon: Loader2, color: "bg-blue-500" },
    { label: "Failed", value: requests.filter((r) => r.status === "failed").length, icon: XCircle, color: "bg-red-500" },
  ];

  return (
    <div className="flex flex-col h-full bg-gray-50 dark:bg-gray-950">
      {/* Header */}
      <div className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 px-6 py-6 flex-shrink-0">
        <div className="max-w-7xl mx-auto">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Document Workflows</h1>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Asynchronous document generation and delivery system</p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {stats.map((stat) => {
              const Icon = stat.icon;
              return (
                <div key={stat.label} className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-4 border border-gray-200 dark:border-gray-800">
                  <div className="flex items-center gap-3">
                    <div className={`${stat.color} rounded-lg p-2`}><Icon className="w-5 h-5 text-white" /></div>
                    <div>
                      <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{stat.value}</p>
                      <p className="text-xs text-gray-600 dark:text-gray-400">{stat.label}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Create Request */}
          <div className="bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-950/30 dark:to-orange-900/20 rounded-xl p-6 border border-orange-200 dark:border-orange-900/50">
            <div className="flex items-center gap-3 mb-4">
              <Plus className="w-6 h-6 text-orange-600 dark:text-orange-400" />
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Create Document Request</h3>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Document Type</label>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                  {documentTypes.map((type) => (
                    <button
                      key={type.value}
                      onClick={() => setSelectedType(type.value)}
                      className={`p-3 rounded-lg border-2 transition-all text-left ${
                        selectedType === type.value
                          ? "border-orange-500 bg-white dark:bg-gray-800 shadow-sm"
                          : "border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-orange-300"
                      }`}
                    >
                      <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{type.label}</p>
                      <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">{type.description}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Request Details</label>
                <div className="flex gap-3">
                  <input
                    type="text"
                    value={newRequest}
                    onChange={(e) => { setNewRequest(e.target.value); setFieldError(""); }}
                    placeholder="Describe the document you need… (min 10 chars)"
                    className="flex-1 px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  />
                  <button
                    onClick={handleCreateRequest}
                    disabled={isCreating}
                    className="px-6 py-3 bg-orange-600 hover:bg-orange-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg transition-colors flex items-center gap-2"
                  >
                    {isCreating ? <><Loader2 className="w-5 h-5 animate-spin" />Creating…</> : <><Send className="w-5 h-5" />Submit</>}
                  </button>
                </div>
                {/* Tier 2 inline field error */}
                {fieldError && (
                  <p className="text-sm text-red-600 dark:text-red-400 mt-1.5">{fieldError}</p>
                )}
                <p className="text-xs text-gray-600 dark:text-gray-400 mt-2">
                  Requests are validated, queued, and processed by background workers
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Request List */}
      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-7xl mx-auto space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Request Queue</h2>
            <span className="text-sm text-gray-600 dark:text-gray-400">{requests.length} requests</span>
          </div>

          {requests.map((request) => (
            <div key={request.id} className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden hover:shadow-lg transition-shadow">
              <div className="px-6 py-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-start gap-4 flex-1">
                    <div className="mt-0.5">{getStatusIcon(request.status)}</div>
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(request.status)}`}>
                          {request.status}
                        </span>
                        <code className="text-xs text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded">
                          {request.id}
                        </code>
                      </div>
                      <p className="text-gray-900 dark:text-gray-100 font-medium mb-2">{request.query}</p>
                      <div className="flex flex-wrap items-center gap-4 text-xs text-gray-600 dark:text-gray-400">
                        <span>Type: <span className="font-medium">{request.type}</span></span>
                        <span>Channel: <span className="font-medium">{request.channel}</span></span>
                        <span>User: <span className="font-medium">{request.userId}</span></span>
                      </div>
                    </div>
                  </div>
                  {request.status === "completed" && (
                    <div className="flex gap-2">
                      <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors">
                        <Eye className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                      </button>
                      <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors">
                        <Download className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                      </button>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-gray-100 dark:border-gray-800">
                  {[
                    { label: "Created", val: request.createdAt },
                    request.startedAt ? { label: "Started", val: request.startedAt } : null,
                    request.completedAt ? { label: "Completed", val: request.completedAt } : null,
                    { label: "Duration", val: null, text: formatDuration(request.startedAt, request.completedAt) },
                  ].filter(Boolean).map((item, i) => (
                    <div key={i}>
                      <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">{item!.label}</p>
                      <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                        {item!.text ?? item!.val!.toLocaleTimeString()}
                      </p>
                    </div>
                  ))}
                </div>

                {request.error && (
                  <div className="mt-4 p-3 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-lg">
                    <div className="flex items-start gap-2">
                      <XCircle className="w-4 h-4 text-red-600 dark:text-red-400 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-red-900 dark:text-red-300 mb-1">Error</p>
                        <p className="text-sm text-red-700 dark:text-red-400">{request.error}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}

          {requests.length === 0 && (
            <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-12 text-center">
              <FileText className="w-12 h-12 text-gray-300 dark:text-gray-700 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">No requests yet</h3>
              <p className="text-gray-600 dark:text-gray-400">Create your first document request to get started</p>
            </div>
          )}
        </div>
      </div>

      <div className="bg-orange-50 dark:bg-orange-950/30 border-t border-orange-100 dark:border-orange-900/50 px-6 py-4 flex-shrink-0">
        <div className="max-w-7xl mx-auto flex items-start gap-3">
          <FileText className="w-5 h-5 text-orange-600 dark:text-orange-400 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-orange-900 dark:text-orange-300 mb-1">Document Workflow</p>
            <p className="text-xs text-orange-700 dark:text-orange-400">
              Request Validation → Queue → Worker Claim → Generation → Delivery → Status Update
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

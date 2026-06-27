import {
  MessageSquare,
  Brain,
  Database,
  FileText,
  TrendingUp,
  CheckCircle,
  AlertCircle
} from "lucide-react";
import { Link } from "react-router";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts";

export function Dashboard() {
  const stats = [
    { name: "Active Conversations", value: "1,284", change: "+12.3%", icon: MessageSquare, color: "bg-blue-500" },
    { name: "Memories Stored", value: "8,742", change: "+23.1%", icon: Brain, color: "bg-purple-500" },
    { name: "Database Queries", value: "3,129", change: "+8.7%", icon: Database, color: "bg-green-500" },
    { name: "Documents Generated", value: "456", change: "+15.2%", icon: FileText, color: "bg-orange-500" },
  ];

  const requestData = [
    { time: "00:00", requests: 120 },
    { time: "04:00", requests: 85 },
    { time: "08:00", requests: 240 },
    { time: "12:00", requests: 380 },
    { time: "16:00", requests: 420 },
    { time: "20:00", requests: 290 },
  ];

  const memoryCategories = [
    { category: "Identity", count: 2340 },
    { category: "Preferences", count: 1890 },
    { category: "Projects", count: 1520 },
    { category: "Goals", count: 980 },
    { category: "Facts", count: 2012 },
  ];

  const recentActivity = [
    { id: 1, user: "user_89234", action: "Started new conversation", time: "2 minutes ago", status: "success" },
    { id: 2, user: "user_45612", action: "Document request completed", time: "5 minutes ago", status: "success" },
    { id: 3, user: "user_78901", action: "Memory audit completed", time: "12 minutes ago", status: "success" },
    { id: 4, user: "user_23456", action: "MongoDB query executed", time: "18 minutes ago", status: "success" },
    { id: 5, user: "user_67890", action: "Document request failed", time: "25 minutes ago", status: "error" },
  ];

  const systemHealth = [
    { component: "FastAPI", status: "healthy", latency: "45ms" },
    { component: "PostgreSQL", status: "healthy", latency: "12ms" },
    { component: "MongoDB", status: "healthy", latency: "8ms" },
    { component: "LangGraph", status: "healthy", latency: "230ms" },
    { component: "Ollama LLM", status: "healthy", latency: "1.2s" },
  ];

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">Dashboard</h1>
        <p className="text-gray-600 dark:text-gray-400">PWS Intelligent Assistant Platform Overview</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.name}
              className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-6 hover:shadow-lg transition-shadow"
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`${stat.color} rounded-lg p-3`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <span className="text-sm font-medium text-green-600 dark:text-green-400 flex items-center gap-1">
                  <TrendingUp className="w-4 h-4" />
                  {stat.change}
                </span>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-1">{stat.value}</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">{stat.name}</p>
            </div>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Request Volume (24h)</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={requestData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="time" stroke="#9ca3af" />
              <YAxis stroke="#9ca3af" />
              <Tooltip contentStyle={{ backgroundColor: "#1f2937", border: "1px solid #374151", borderRadius: "8px", color: "#f9fafb" }} />
              <Line key="requests" type="monotone" dataKey="requests" stroke="#3b82f6" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Memory by Category</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={memoryCategories}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="category" stroke="#9ca3af" />
              <YAxis stroke="#9ca3af" />
              <Tooltip contentStyle={{ backgroundColor: "#1f2937", border: "1px solid #374151", borderRadius: "8px", color: "#f9fafb" }} />
              <Bar key="count" dataKey="count" fill="#8b5cf6" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Recent Activity</h3>
            <Link to="/monitoring" className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300">
              View all
            </Link>
          </div>
          <div className="space-y-4">
            {recentActivity.map((activity) => (
              <div key={activity.id} className="flex items-start gap-3 pb-4 border-b border-gray-100 dark:border-gray-800 last:border-0 last:pb-0">
                <div className={`rounded-full p-2 ${activity.status === "success" ? "bg-green-100 dark:bg-green-950/50" : "bg-red-100 dark:bg-red-950/50"}`}>
                  {activity.status === "success" ? (
                    <CheckCircle className="w-4 h-4 text-green-600 dark:text-green-400" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400" />
                  )}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{activity.action}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-500">
                    {activity.user} · {activity.time}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* System Health */}
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">System Health</h3>
            <span className="px-3 py-1 bg-green-100 dark:bg-green-950/50 text-green-700 dark:text-green-400 rounded-full text-xs font-medium">
              All Systems Operational
            </span>
          </div>
          <div className="space-y-4">
            {systemHealth.map((system) => (
              <div key={system.component} className="flex items-center justify-between pb-4 border-b border-gray-100 dark:border-gray-800 last:border-0 last:pb-0">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-green-500 rounded-full" />
                  <span className="text-sm font-medium text-gray-900 dark:text-gray-100">{system.component}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-gray-500 dark:text-gray-500">{system.latency}</span>
                  <span className="px-2 py-1 bg-green-50 dark:bg-green-950/40 text-green-700 dark:text-green-400 rounded text-xs">
                    {system.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link to="/chat" className="bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-xl p-6 hover:shadow-lg transition-all">
          <MessageSquare className="w-8 h-8 mb-3" />
          <h4 className="font-semibold mb-1">Start Chat</h4>
          <p className="text-sm text-blue-100">Test the assistant</p>
        </Link>
        <Link to="/memory" className="bg-gradient-to-br from-purple-500 to-purple-600 text-white rounded-xl p-6 hover:shadow-lg transition-all">
          <Brain className="w-8 h-8 mb-3" />
          <h4 className="font-semibold mb-1">Manage Memory</h4>
          <p className="text-sm text-purple-100">View stored memories</p>
        </Link>
        <Link to="/queries" className="bg-gradient-to-br from-green-500 to-green-600 text-white rounded-xl p-6 hover:shadow-lg transition-all">
          <Database className="w-8 h-8 mb-3" />
          <h4 className="font-semibold mb-1">Run Queries</h4>
          <p className="text-sm text-green-100">Query MongoDB</p>
        </Link>
        <Link to="/documents" className="bg-gradient-to-br from-orange-500 to-orange-600 text-white rounded-xl p-6 hover:shadow-lg transition-all">
          <FileText className="w-8 h-8 mb-3" />
          <h4 className="font-semibold mb-1">Documents</h4>
          <p className="text-sm text-orange-100">Manage workflows</p>
        </Link>
      </div>
    </div>
  );
}

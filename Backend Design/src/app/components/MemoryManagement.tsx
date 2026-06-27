import { useState } from "react";
import { 
  Brain, 
  Search, 
  Filter, 
  Trash2, 
  Edit2, 
  Star, 
  Clock,
  Tag,
  TrendingUp,
  AlertCircle,
  CheckCircle2
} from "lucide-react";

interface Memory {
  id: string;
  content: string;
  category: string;
  attribute: string;
  scope: string;
  importance: number;
  confidence: number;
  accessCount: number;
  createdAt: Date;
  updatedAt: Date;
  expiresAt?: Date;
  lastAccessed?: Date;
}

export function MemoryManagement() {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMemory, setSelectedMemory] = useState<Memory | null>(null);

  const memories: Memory[] = [
    {
      id: "mem_1",
      content: "User prefers dark mode for all interfaces",
      category: "preferences",
      attribute: "ui_theme",
      scope: "user",
      importance: 8,
      confidence: 9,
      accessCount: 23,
      createdAt: new Date("2026-06-20"),
      updatedAt: new Date("2026-06-22"),
      lastAccessed: new Date("2026-06-24"),
    },
    {
      id: "mem_2",
      content: "User's name is Sarah Chen",
      category: "identity",
      attribute: "name",
      scope: "user",
      importance: 10,
      confidence: 10,
      accessCount: 45,
      createdAt: new Date("2026-06-15"),
      updatedAt: new Date("2026-06-15"),
      lastAccessed: new Date("2026-06-24"),
    },
    {
      id: "mem_3",
      content: "Working on Q3 product launch project",
      category: "projects",
      attribute: "current_project",
      scope: "user",
      importance: 7,
      confidence: 8,
      accessCount: 12,
      createdAt: new Date("2026-06-18"),
      updatedAt: new Date("2026-06-23"),
      expiresAt: new Date("2026-09-30"),
      lastAccessed: new Date("2026-06-23"),
    },
    {
      id: "mem_4",
      content: "Prefers concise responses without excessive detail",
      category: "preferences",
      attribute: "response_style",
      scope: "user",
      importance: 6,
      confidence: 7,
      accessCount: 18,
      createdAt: new Date("2026-06-19"),
      updatedAt: new Date("2026-06-21"),
      lastAccessed: new Date("2026-06-24"),
    },
    {
      id: "mem_5",
      content: "Goal: Improve system observability by end of quarter",
      category: "goals",
      attribute: "quarterly_goal",
      scope: "user",
      importance: 8,
      confidence: 9,
      accessCount: 8,
      createdAt: new Date("2026-06-20"),
      updatedAt: new Date("2026-06-20"),
      expiresAt: new Date("2026-09-30"),
      lastAccessed: new Date("2026-06-23"),
    },
    {
      id: "mem_6",
      content: "Python is primary programming language",
      category: "identity",
      attribute: "programming_language",
      scope: "user",
      importance: 7,
      confidence: 9,
      accessCount: 15,
      createdAt: new Date("2026-06-16"),
      updatedAt: new Date("2026-06-16"),
      lastAccessed: new Date("2026-06-24"),
    },
  ];

  const categories = [
    { name: "All", value: "all", count: 6 },
    { name: "Identity", value: "identity", count: 2 },
    { name: "Preferences", value: "preferences", count: 2 },
    { name: "Projects", value: "projects", count: 1 },
    { name: "Goals", value: "goals", count: 1 },
  ];

  const filteredMemories = memories.filter((memory) => {
    const matchesCategory = selectedCategory === "all" || memory.category === selectedCategory;
    const matchesSearch = memory.content.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      identity: "bg-blue-100 text-blue-700",
      preferences: "bg-purple-100 text-purple-700",
      projects: "bg-green-100 text-green-700",
      goals: "bg-orange-100 text-orange-700",
      facts: "bg-pink-100 text-pink-700",
    };
    return colors[category] || "bg-gray-100 text-gray-700";
  };

  const getImportanceColor = (importance: number) => {
    if (importance >= 8) return "text-red-600";
    if (importance >= 6) return "text-orange-600";
    return "text-yellow-600";
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  };

  return (
    <div className="flex flex-col h-full bg-gray-50 dark:bg-gray-950">
      {/* Header */}
      <div className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 px-6 py-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Memory Management</h1>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                Long-term memory storage and lifecycle management
              </p>
            </div>
            <button className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors flex items-center gap-2">
              <Brain className="w-4 h-4" />
              Audit Memories
            </button>
          </div>

          {/* Search and Filter */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search memories..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>
            <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-2">
              <Filter className="w-4 h-4" />
              Filters
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="max-w-7xl mx-auto p-6">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Sidebar - Categories */}
            <div className="lg:col-span-1">
              <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-4">
                <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-3">Categories</h3>
                <div className="space-y-2">
                  {categories.map((category) => (
                    <button
                      key={category.value}
                      onClick={() => setSelectedCategory(category.value)}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors ${
                        selectedCategory === category.value
                          ? "bg-purple-50 text-purple-700"
                          : "text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800"
                      }`}
                    >
                      <span>{category.name}</span>
                      <span className="px-2 py-0.5 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-full text-xs">
                        {category.count}
                      </span>
                    </button>
                  ))}
                </div>

                {/* Stats */}
                <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-800 space-y-4">
                  <div>
                    <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Total Memories</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">6</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Avg. Confidence</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">8.7</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Total Accesses</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">121</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Main Content - Memory List */}
            <div className="lg:col-span-3 space-y-4">
              {filteredMemories.map((memory) => (
                <div
                  key={memory.id}
                  className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-6 hover:shadow-lg transition-shadow cursor-pointer"
                  onClick={() => setSelectedMemory(memory)}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-start gap-3 flex-1">
                      <div className="mt-1">
                        <Brain className="w-5 h-5 text-purple-600" />
                      </div>
                      <div className="flex-1">
                        <p className="text-gray-900 dark:text-gray-100 font-medium mb-2">{memory.content}</p>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getCategoryColor(memory.category)}`}>
                            {memory.category}
                          </span>
                          <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded-full text-xs">
                            {memory.attribute}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                        <Edit2 className="w-4 h-4 text-gray-600" />
                      </button>
                      <button className="p-2 hover:bg-red-50 rounded-lg transition-colors">
                        <Trash2 className="w-4 h-4 text-red-600" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-gray-100 dark:border-gray-800">
                    <div className="flex items-center gap-2">
                      <Star className={`w-4 h-4 ${getImportanceColor(memory.importance)}`} />
                      <div>
                        <p className="text-xs text-gray-500 dark:text-gray-500">Importance</p>
                        <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">{memory.importance}/10</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-green-600" />
                      <div>
                        <p className="text-xs text-gray-500 dark:text-gray-500">Confidence</p>
                        <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">{memory.confidence}/10</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-blue-600" />
                      <div>
                        <p className="text-xs text-gray-500 dark:text-gray-500">Accesses</p>
                        <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">{memory.accessCount}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-gray-400" />
                      <div>
                        <p className="text-xs text-gray-500 dark:text-gray-500">Created</p>
                        <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">{formatDate(memory.createdAt)}</p>
                      </div>
                    </div>
                  </div>

                  {memory.expiresAt && (
                    <div className="mt-3 flex items-center gap-2 text-xs text-orange-600 bg-orange-50 px-3 py-2 rounded-lg">
                      <AlertCircle className="w-4 h-4" />
                      Expires on {formatDate(memory.expiresAt)}
                    </div>
                  )}
                </div>
              ))}

              {filteredMemories.length === 0 && (
                <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-12 text-center">
                  <Brain className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">No memories found</h3>
                  <p className="text-gray-600">Try adjusting your search or filters</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Memory Lifecycle Info */}
      <div className="bg-blue-50 dark:bg-blue-950/30 border-t border-blue-100 dark:border-blue-900/50 px-6 py-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-start gap-3">
            <Brain className="w-5 h-5 text-blue-600 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm font-medium text-blue-900 dark:text-blue-300 mb-1">Memory Lifecycle</p>
              <p className="text-xs text-blue-700 dark:text-blue-400">
                Extraction → Review → Storage → Retrieval → Audit. Memories are ranked by importance, confidence, access count, and recency.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

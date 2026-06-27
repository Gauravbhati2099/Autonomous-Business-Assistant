import { useState, useRef, useEffect, useCallback } from "react";
import {
  Send,
  User,
  Bot,
  Loader2,
  Settings,
  Plus,
} from "lucide-react";

/* ============================================================================
   Types
============================================================================ */

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

interface Conversation {
  conversation_id: string;
  user_id: string;
  title: string;
  created_at: string;
  updated_at: string;
}

interface HistoryMessage {
  message_id: string;
  role: "user" | "assistant";
  content: string;
  created_at: string;
  created_at_ns?: number;
}

interface ConversationListResponse {
  user_id: string;
  conversations: Conversation[];
}

interface HistoryResponse {
  user_id: string;
  conversation_id: string;
  messages: HistoryMessage[];
}

interface ChatResponse {
  response: string;
  user_id: string;
  conversation_id: string;
  duration_ms: number;
}

/* ============================================================================
   Config
============================================================================ */

const API_BASE =
  import.meta.env.VITE_API_URL ??
  "http://localhost:8000";

const USER_ID =
  import.meta.env.VITE_USER_ID ??
  "mock-user";

/* ============================================================================
   API Helper
============================================================================ */

async function api<T>(
  endpoint: string,
  options?: RequestInit
): Promise<T> {
  const response = await fetch(
    `${API_BASE}${endpoint}`,
    {
      headers: {
        "Content-Type": "application/json",
      },
      ...options,
    }
  );

  if (!response.ok) {
    let message = "Request failed";

    try {
      const body = await response.json();
      message = body.detail ?? message;
    } catch {}

    throw new Error(message);
  }

  return response.json();
}

/* ============================================================================
   Constants
============================================================================ */

const INITIAL_MESSAGE: Message = {
  id: "welcome",
  role: "assistant",
  content:
    "Hello! I'm the PWS Intelligent Assistant. How can I help you today?",
  timestamp: new Date(),
};

/* ============================================================================
   Helpers
============================================================================ */

function historyToMessages(
  history: HistoryMessage[]
): Message[] {
  if (!history.length) {
    return [INITIAL_MESSAGE];
  }

  return history.map((m) => ({
    id: m.message_id,
    role: m.role,
    content: m.content,
    timestamp: new Date(m.created_at),
  }));
}

function sortConversations(
  conversations: Conversation[]
) {
  return [...conversations].sort(
    (a, b) =>
      new Date(b.updated_at).getTime() -
      new Date(a.updated_at).getTime()
  );
}

/* ============================================================================
   Component
============================================================================ */

export function ChatInterface() {
  const messagesEndRef =
    useRef<HTMLDivElement>(null);

  /* ------------------------------------------------------------------------
     Session
  ------------------------------------------------------------------------ */

  const [userId] =
    useState(USER_ID);

  /* ------------------------------------------------------------------------
     Conversation State
  ------------------------------------------------------------------------ */

  const [
    conversations,
    setConversations,
  ] = useState<Conversation[]>([]);

  const [
    selectedConversation,
    setSelectedConversation,
  ] =
    useState<Conversation | null>(
      null
    );

  /* ------------------------------------------------------------------------
     Chat State
  ------------------------------------------------------------------------ */

  const [
    messages,
    setMessages,
  ] = useState<Message[]>([
    INITIAL_MESSAGE,
  ]);

  const [input, setInput] =
    useState("");

  /* ------------------------------------------------------------------------
     Loading
  ------------------------------------------------------------------------ */

  const [
    loadingConversations,
    setLoadingConversations,
  ] = useState(true);

  const [
    loadingHistory,
    setLoadingHistory,
  ] = useState(false);

  const [
    sendingMessage,
    setSendingMessage,
  ] = useState(false);

  const [
    creatingConversation,
    setCreatingConversation,
  ] = useState(false);

  /* ------------------------------------------------------------------------
     Error
  ------------------------------------------------------------------------ */

  const [error, setError] =
    useState<string | null>(null);

  /* ------------------------------------------------------------------------
     Auto Scroll
  ------------------------------------------------------------------------ */

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages]);

  /* ==========================================================================
     Backend Methods
     (Part 2 starts here)
  ========================================================================== */

    /* ------------------------------------------------------------------------
     Load Conversation History
  ------------------------------------------------------------------------ */

  const loadHistory = useCallback(
    async (conversation: Conversation) => {
      try {
        setLoadingHistory(true);
        setError(null);

        const result =
          await api<HistoryResponse>(
            `/history/${userId}/${conversation.conversation_id}`
          );

        setMessages(
          historyToMessages(result.messages)
        );

        setSelectedConversation(
          conversation
        );
      } catch (err) {
        console.error(err);

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load conversation."
        );
      } finally {
        setLoadingHistory(false);
      }
    },
    [userId]
  );

  /* ------------------------------------------------------------------------
     Create Conversation
  ------------------------------------------------------------------------ */

  const createConversation =
    useCallback(async () => {
      try {
        setCreatingConversation(true);
        setError(null);

        const conversation =
          await api<Conversation>(
            "/conversations",
            {
              method: "POST",
              body: JSON.stringify({
                user_id: userId,
                title: "New Conversation",
              }),
            }
          );

        setConversations((prev) =>
          sortConversations([
            conversation,
            ...prev,
          ])
        );

        setSelectedConversation(
          conversation
        );

        setMessages([
          INITIAL_MESSAGE,
        ]);

        return conversation;
      } catch (err) {
        console.error(err);

        setError(
          err instanceof Error
            ? err.message
            : "Unable to create conversation."
        );

        return null;
      } finally {
        setCreatingConversation(false);
      }
    }, [userId]);

  /* ------------------------------------------------------------------------
     Load Conversations
  ------------------------------------------------------------------------ */

  const loadConversations =
    useCallback(async () => {
      try {
        setLoadingConversations(true);
        setError(null);

        const result =
          await api<ConversationListResponse>(
            `/conversations/${userId}`
          );

        const sorted =
          sortConversations(
            result.conversations ?? []
          );

        setConversations(sorted);

        if (sorted.length === 0) {
          await createConversation();
          return;
        }

        await loadHistory(sorted[0]);
      } catch (err) {
        console.error(err);

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load conversations."
        );
      } finally {
        setLoadingConversations(false);
      }
    }, [
      userId,
      createConversation,
      loadHistory,
    ]);

  /* ------------------------------------------------------------------------
     Send Message
  ------------------------------------------------------------------------ */

  const sendMessage =
    useCallback(async () => {
      if (!input.trim()) return;

      if (!selectedConversation)
        return;

      if (sendingMessage)
        return;

      const text = input.trim();

      setInput("");

      const userMessage: Message = {
        id: `${Date.now()}-user`,
        role: "user",
        content: text,
        timestamp: new Date(),
      };

      setMessages((prev) => [
        ...prev,
        userMessage,
      ]);

      setSendingMessage(true);
      setError(null);

      try {
        const response =
          await api<ChatResponse>(
            "/chat",
            {
              method: "POST",
              body: JSON.stringify({
                user_id: userId,
                conversation_id:
                  selectedConversation.conversation_id,
                message: text,
              }),
            }
          );

        const assistantMessage: Message =
          {
            id: `${Date.now()}-user`,
            role: "assistant",
            content:
              response.response,
            timestamp: new Date(),
          };

        setMessages((prev) => [
          ...prev,
          assistantMessage,
        ]);

        setConversations((prev) =>
          sortConversations(
            prev.map((c) =>
              c.conversation_id ===
              selectedConversation.conversation_id
                ? {
                    ...c,
                    updated_at:
                      new Date().toISOString(),
                  }
                : c
            )
          )
        );
      } catch (err) {
        console.error(err);

        setError(
          err instanceof Error
            ? err.message
            : "Failed to send message."
        );
      } finally {
        setSendingMessage(false);
      }
    }, [
      input,
      sendingMessage,
      selectedConversation,
      userId,
    ]);

  /* ------------------------------------------------------------------------
     Handlers
  ------------------------------------------------------------------------ */

  const handleNewChat =
    async () => {
      await createConversation();
    };

  const handleConversationChange =
    async (
      conversationId: string
    ) => {
      const conversation =
        conversations.find(
          (c) =>
            c.conversation_id ===
            conversationId
        );

      if (!conversation)
        return;

      await loadHistory(
        conversation
      );
    };

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (
      e.key === "Enter" &&
      !e.shiftKey
    ) {
      e.preventDefault();
      sendMessage();
    }
  };

  /* ------------------------------------------------------------------------
     Initial Load
  ------------------------------------------------------------------------ */

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  /* ==========================================================================
     JSX
     (Part 3 starts here)
  ========================================================================== */

    return (
    <div className="flex flex-col h-full bg-gray-50 dark:bg-gray-950">

      {/* ============================================================
          Header
      ============================================================ */}

      <div className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 px-6 py-4 flex-shrink-0">

        <div className="max-w-7xl mx-auto">

          <div className="flex items-center justify-between gap-4">

            <div>

              <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                Chat Interface
              </h1>

              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                Testing LangGraph conversational workflow
              </p>

            </div>

            <div className="flex items-center gap-3">

              <button
                onClick={handleNewChat}
                disabled={creatingConversation}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-lg transition-colors flex items-center gap-2"
              >
                {creatingConversation ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Plus className="w-4 h-4" />
                )}

                New Chat
              </button>

              <button
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              >
                <Settings className="w-5 h-5 text-gray-600 dark:text-gray-400" />
              </button>

            </div>

          </div>

        </div>

      </div>

      {/* ============================================================
          Conversation Controls
      ============================================================ */}

      <div className="bg-blue-50 dark:bg-blue-950/30 border-b border-blue-100 dark:border-blue-900/50 px-6 py-4">

        <div className="max-w-7xl mx-auto space-y-4">

          <div className="flex flex-wrap items-center gap-3">

            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Conversation
            </label>

            <select
              value={
                selectedConversation?.conversation_id ??
                ""
              }
              disabled={
                loadingConversations ||
                conversations.length === 0
              }
              onChange={(e) =>
                handleConversationChange(
                  e.target.value
                )
              }
              className="min-w-[320px] px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {conversations.map(
                (conversation) => (
                  <option
                    key={
                      conversation.conversation_id
                    }
                    value={
                      conversation.conversation_id
                    }
                  >
                    {conversation.title}
                  </option>
                )
              )}
            </select>

            {loadingConversations && (
              <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
            )}

          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">

            <div className="flex items-center gap-2">

              <span className="text-sm text-gray-600 dark:text-gray-400">
                User
              </span>

              <code className="px-2 py-1 rounded bg-white dark:bg-gray-800 text-xs text-blue-600 dark:text-blue-400">

                {userId}

              </code>

            </div>

            <div className="flex items-center gap-2">

              <span className="text-sm text-gray-600 dark:text-gray-400">
                Conversation
              </span>

              <code className="px-2 py-1 rounded bg-white dark:bg-gray-800 text-xs text-blue-600 dark:text-blue-400">

                {selectedConversation?.conversation_id ??
                  "--"}

              </code>

            </div>

            <div className="flex items-center gap-2">

              <div className="w-2 h-2 rounded-full bg-green-500" />

              <span className="text-sm text-gray-700 dark:text-gray-300">

                Graph Active

              </span>

            </div>

          </div>

        </div>

      </div>

      {/* ============================================================
          Error
      ============================================================ */}

      {error && (

        <div className="px-6 pt-4">

          <div className="max-w-7xl mx-auto">

            <div className="rounded-lg border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/30 px-4 py-3">

              <p className="text-sm text-red-700 dark:text-red-300">

                {error}

              </p>

            </div>

          </div>

        </div>

      )}

      {/* ============================================================
          Messages
      ============================================================ */}

      <div className="flex-1 overflow-y-auto px-6 py-6">

        <div className="max-w-5xl mx-auto space-y-6">

          {loadingHistory ? (

            <div className="flex justify-center py-16">

              <Loader2 className="w-8 h-8 animate-spin text-blue-600" />

            </div>

          ) : (

            <>
              {messages.map((message) => (                <div
                  key={message.id}
                  className={`flex gap-4 ${
                    message.role === "user"
                      ? "justify-end"
                      : "justify-start"
                  }`}
                >
                  {message.role === "assistant" && (
                    <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                      <Bot className="w-6 h-6 text-white" />
                    </div>
                  )}

                  <div
                    className={`max-w-2xl px-5 py-4 rounded-2xl shadow-sm ${
                      message.role === "user"
                        ? "bg-blue-600 text-white"
                        : "bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-gray-900 dark:text-gray-100"
                    }`}
                  >
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">
                      {message.content}
                    </p>

                    <p
                      className={`text-xs mt-3 ${
                        message.role === "user"
                          ? "text-blue-100"
                          : "text-gray-500 dark:text-gray-500"
                      }`}
                    >
                      {message.timestamp.toLocaleTimeString()}
                    </p>
                  </div>

                  {message.role === "user" && (
                    <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-br from-green-400 to-blue-500 rounded-full flex items-center justify-center">
                      <User className="w-6 h-6 text-white" />
                    </div>
                  )}
                </div>
              ))}

              {sendingMessage && (
                <div className="flex gap-4 justify-start">

                  <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                    <Bot className="w-6 h-6 text-white" />
                  </div>

                  <div className="px-5 py-4 rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800">

                    <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400">

                      <Loader2 className="w-4 h-4 animate-spin" />

                      <span className="text-sm">
                        Processing through LangGraph...
                      </span>

                    </div>

                  </div>

                </div>
              )}

              {!loadingHistory &&
                messages.length === 1 &&
                messages[0].id ===
                  INITIAL_MESSAGE.id &&
                !sendingMessage && (

                  <div className="py-12 text-center">

                    <Bot className="mx-auto w-14 h-14 text-blue-500 mb-4" />

                    <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">

                      Start a Conversation

                    </h2>

                    <p className="mt-2 text-gray-500 dark:text-gray-400 max-w-xl mx-auto">

                      Ask questions, query databases,
                      retrieve memories, generate
                      documents, or interact with your
                      LangGraph assistant.

                    </p>

                  </div>
                )}

              <div ref={messagesEndRef} />

            </>

          )}

        </div>

      </div>

      {/* ============================================================
          Input
      ============================================================ */}

      <div className="bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 px-6 py-4 flex-shrink-0">

        <div className="max-w-5xl mx-auto">

          <div className="flex gap-3">

            <input
              type="text"
              value={input}
              onChange={(e) =>
                setInput(e.target.value)
              }
              onKeyDown={handleKeyDown}
              disabled={
                sendingMessage ||
                !selectedConversation
              }
              placeholder={
                selectedConversation
                  ? "Type your message..."
                  : "Create a conversation to begin..."
              }
              className="flex-1 px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
            />

            <button
              onClick={sendMessage}
              disabled={
                !input.trim() ||
                sendingMessage ||
                !selectedConversation
              }
              className="px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg transition-colors flex items-center gap-2"
            >
              {sendingMessage ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Send className="w-5 h-5" />
              )}

              <span className="hidden sm:inline">
                Send
              </span>
            </button>

          </div>

          <div className="flex items-center justify-between mt-3 text-xs text-gray-500 dark:text-gray-500">

            <span>
              Identity Resolution → Scope Building →
              Memory Retrieval → Routing →
              Response Generation
            </span>

            {selectedConversation && (
              <span className="font-mono">

                {selectedConversation.conversation_id}

              </span>
            )}

          </div>

        </div>

      </div>

    </div>
  );
}
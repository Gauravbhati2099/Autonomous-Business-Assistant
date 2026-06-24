/* Module: ChatPage.jsx. Contains frontend logic. */

import {
  useEffect,
  useMemo,
  useState,
} from "react";
import AppLayout from "../components/layout/AppLayout";
import ChatWindow from "../components/chat/ChatWindow";
import {
  createConversation,
  deleteConversation,
  getConversationHistory,
  listConversations,
} from "../services/chatApi";

const starterConversations = [
  {
    id: "retro-ops",
    title: "Retro Ops Desk",
    messages: [
      {
        role: "assistant",
        content:
          "Ready. I can answer with your saved memory when the backend is running.",
      },
    ],
  },
];

/* Getstoragekeys. */
function getStorageKeys(userId) {
  return {
    conversations:
      `persistchat:${userId}:conversations`,
    activeId:
      `persistchat:${userId}:activeConversation`,
  };
}

/* Loadconversations. */
function loadConversations(userId) {
  try {
    const { conversations } =
      getStorageKeys(userId);
    const saved = window.localStorage.getItem(
      conversations
    );

    if (!saved) return starterConversations;

    const parsed = JSON.parse(saved);

    if (
      Array.isArray(parsed) &&
      parsed.length > 0
    ) {
      return parsed;
    }
  } catch {
    return starterConversations;
  }

  return starterConversations;
}

/* Cleanforstorage. */
function cleanForStorage(conversations) {
  return conversations.map((conversation) => ({
    ...conversation,
    messages: conversation.messages.map((source) => {
      const message = { ...source };

      delete message.streaming;
      delete message.error;

      return message;
    }),
  }));
}

/* Backendconversationtoui. */
function backendConversationToUi(conversation) {
  return {
    id: conversation.conversation_id,
    title:
      conversation.title || "New Conversation",
    messages: [
      {
        role: "assistant",
        content:
          "Conversation loaded. What would you like to continue with?",
      },
    ],
  };
}

/* Backendmessagetoui. */
function backendMessageToUi(message) {
  return {
    id: message.message_id,
    role: message.role,
    content: message.content,
  };
}

/* Chatpage. */
export default function ChatPage({
  user,
  onLogout,
}) {
  const [developerMode, setDeveloperMode] =
    useState(false);
  const [clientLogs, setClientLogs] =
    useState([]);
  const [backendLoaded, setBackendLoaded] =
    useState(false);
  const [conversations, setConversations] =
    useState(() =>
      loadConversations(user.id)
    );
  const [activeId, setActiveId] =
    useState(() => {
      const keys = getStorageKeys(user.id);
      const saved =
        window.localStorage.getItem(
          keys.activeId
        );

      return saved || starterConversations[0].id;
    });

  const activeConversation = useMemo(
    () =>
      conversations.find(
        (conversation) =>
          conversation.id === activeId
      ) || conversations[0],
    [activeId, conversations]
  );

  useEffect(() => {
    let cancelled = false;

    async function loadBackendConversations() {
      try {
        const data = await listConversations(
          user.id
        );

        if (cancelled) return;

        if (
          Array.isArray(data.conversations) &&
          data.conversations.length > 0
        ) {
          const loaded =
            data.conversations.map(
              backendConversationToUi
            );

          setConversations(loaded);
          setActiveId((current) =>
            loaded.some(
              (conversation) =>
                conversation.id === current
            )
              ? current
              : loaded[0].id
          );
        }

        setBackendLoaded(true);
      } catch (err) {
        addClientLog({
          level: "error",
          message:
            "backend conversations unavailable",
          meta: {
            detail:
              err instanceof Error
                ? err.message
                : "unknown",
          },
        });
      }
    }

    loadBackendConversations();

    return () => {
      cancelled = true;
    };
  }, [user.id]);

  useEffect(() => {
    if (!backendLoaded) return;

    let cancelled = false;

    async function loadHistory() {
      try {
        const data =
          await getConversationHistory(
            user.id,
            activeConversation.id
          );

        if (cancelled) return;

        if (
          Array.isArray(data.messages) &&
          data.messages.length > 0
        ) {
          updateMessages(
            activeConversation.id,
            () =>
              data.messages.map(
                backendMessageToUi
              )
          );
        }
      } catch (err) {
        addClientLog({
          level: "error",
          message: "backend history unavailable",
          meta: {
            conversationId:
              activeConversation.id,
            detail:
              err instanceof Error
                ? err.message
                : "unknown",
          },
        });
      }
    }

    loadHistory();

    return () => {
      cancelled = true;
    };
  }, [
    activeConversation.id,
    backendLoaded,
    user.id,
  ]);

  useEffect(() => {
    const keys = getStorageKeys(user.id);

    window.localStorage.setItem(
      keys.conversations,
      JSON.stringify(
        cleanForStorage(conversations)
      )
    );
  }, [conversations, user.id]);

  useEffect(() => {
    const keys = getStorageKeys(user.id);

    window.localStorage.setItem(
      keys.activeId,
      activeConversation.id
    );
  }, [activeConversation.id, user.id]);

  /* Updatemessages. */
  function updateMessages(conversationId, updater) {
    setConversations((current) =>
      current.map((conversation) =>
        conversation.id === conversationId
          ? {
              ...conversation,
              messages: updater(
                conversation.messages
              ),
            }
          : conversation
      )
    );
  }

  /* Handlenewconversation. */
  const handleNewConversation = async () => {
    let id = crypto.randomUUID();
    let title = "New Chat";

    try {
      const created =
        await createConversation(
          user.id,
          title
        );

      id = created.conversation_id;
      title = created.title || title;
    } catch (err) {
      addClientLog({
        level: "error",
        message:
          "backend conversation create failed",
        meta: {
          detail:
            err instanceof Error
              ? err.message
              : "unknown",
        },
      });
    }

    setConversations((current) => [
      {
        id,
        title,
        messages: [
          {
            role: "assistant",
            content:
              "Hi! I drafted a greeting for you. What should we work on?",
          },
        ],
      },
      ...current,
    ]);

    setActiveId(id);
  };

  /* Handlerename. */
  const handleRename = (conversationId, title) => {
    setConversations((current) =>
      current.map((conversation) =>
        conversation.id === conversationId
          ? {
              ...conversation,
              title,
            }
          : conversation
      )
    );
  };

  const handleDeleteConversation = async (
    conversationId
  ) => {
    const conversation = conversations.find(
      (item) => item.id === conversationId
    );

    if (!conversation) return;

    const confirmed = window.confirm(
      `Delete "${conversation.title}"? This cannot be undone.`
    );

    if (!confirmed) return;

    try {
      await deleteConversation(
        user.id,
        conversationId
      );
    } catch (err) {
      addClientLog({
        level: "error",
        message: "backend conversation delete failed",
        meta: {
          conversationId,
          detail:
            err instanceof Error
              ? err.message
              : "unknown",
        },
      });
    }

    setConversations((current) => {
      const next = current.filter(
        (item) => item.id !== conversationId
      );

      if (next.length === 0) {
        const fallbackId = crypto.randomUUID();

        setActiveId(fallbackId);

        return [
          {
            id: fallbackId,
            title: "New Chat",
            messages: [
              {
                role: "assistant",
                content:
                  "Hi! I drafted a greeting for you. What should we work on?",
              },
            ],
          },
        ];
      }

      if (conversationId === activeId) {
        setActiveId(next[0].id);
      }

      return next;
    });
  };

  /* Addclientlog. */
  function addClientLog(log) {
    setClientLogs((current) => [
      {
        time: new Date().toLocaleTimeString(),
        level: log.level || "info",
        message: log.message,
        meta: log.meta || {},
      },
      ...current,
    ].slice(0, 100));
  }

  return (
    <AppLayout
      user={user}
      developerMode={developerMode}
      clientLogs={clientLogs}
      conversations={conversations}
      activeId={activeConversation.id}
      onSelectConversation={setActiveId}
      onNewConversation={handleNewConversation}
      onDeleteConversation={handleDeleteConversation}
      onToggleDeveloperMode={() =>
        setDeveloperMode((current) => !current)
      }
      onLogout={onLogout}
    >
      <ChatWindow
        user={user}
        conversation={activeConversation}
        updateMessages={updateMessages}
        onRename={handleRename}
        onLog={addClientLog}
      />
    </AppLayout>
  );
}

/* Module: ChatWindow.jsx. Contains frontend logic. */

import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  Loader2,
} from "lucide-react";
import Message from "./Message";
import ChatInput from "./ChatInput";
import SuggestedPrompts from "./SuggestedPrompts";


const prompts = [
  "What do you remember about me?",
  "Summarize this conversation.",
  "What project am I building?",
];

const newChatDraft = "Hi, ";

/* Chatwindow. */
export default function ChatWindow({
  user,
  conversation,
  updateMessages,
  onRename,
  onLog,
}) {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const scrollRef = useRef(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [conversation.messages, loading]);

  useEffect(() => {
    const hasUserMessage =
      conversation.messages.some(
        (message) => message.role === "user"
      );

    setInput(hasUserMessage ? "" : newChatDraft);
  }, [conversation.id, conversation.messages]);

  /* Handlesend. */
  const handleSend = async (value = input) => {
    const text = value.trim();

    if (!text || loading) return;

    const assistantId = crypto.randomUUID();
    const isFirstUserMessage =
      conversation.messages.filter(
        (message) => message.role === "user"
      ).length === 0;

    setError("");
    setInput("");
    setLoading(true);

    onLog?.({
      level: "info",
      message: "message queued",
      meta: {
        conversationId: conversation.id,
        chars: text.length,
      },
    });

    updateMessages(conversation.id, (messages) => [
      ...messages,
      {
        id: crypto.randomUUID(),
        role: "user",
        content: text,
      },
      {
        id: assistantId,
        role: "assistant",
        content: "",
        streaming: true,
      },
    ]);

    if (isFirstUserMessage) {
      onRename(
        conversation.id,
        text.length > 34
          ? `${text.slice(0, 34)}...`
          : text
      );
    }

    try {
      await streamMessage({
        message: text,
        conversationId: conversation.id,
        userId: user.id,
        onLog,
        onChunk: (chunk) => {
          updateMessages(conversation.id, (messages) =>
            messages.map((message) =>
              message.id === assistantId
                ? {
                    ...message,
                    content:
                      message.content + chunk,
                  }
                : message
            )
          );
        },
        onDone: (data) => {
          if (data?.title) {
            onRename(
              conversation.id,
              data.title
            );
          }

          updateMessages(conversation.id, (messages) =>
            messages.map((message) =>
              message.id === assistantId
                ? {
                    ...message,
                    streaming: false,
                  }
                : message
            )
          );
        },
      });
    } catch (err) {
      const detail =
        err instanceof Error
          ? err.message
          : "Unexpected chat error.";

      setError(detail);

      onLog?.({
        level: "error",
        message: "chat failed",
        meta: {
          conversationId: conversation.id,
          detail,
        },
      });

      updateMessages(conversation.id, (messages) =>
        messages.map((message) =>
          message.id === assistantId
            ? {
                ...message,
                streaming: false,
                content:
                  "I could not reach the backend. Check that FastAPI is running on port 8000 and try again.",
                error: true,
              }
            : message
        )
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="flex h-full min-h-0 flex-col">
      <div className="border-b border-[#1d3554] bg-[#07111f] px-4 py-4 md:px-8">
        <div className="mx-auto w-full max-w-4xl">
          <p className="text-xs uppercase tracking-[0.2em] text-[#8fb3d4]">
            Conversation
          </p>
          <h2 className="mt-1 truncate text-xl font-semibold text-[#f5fbff]">
            {conversation.title}
          </h2>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="min-h-0 flex-1 overflow-y-auto px-4 py-5 md:px-8"
      >
        <div className="mx-auto flex w-full max-w-4xl flex-col gap-5">
          {conversation.messages.map((message, index) => (
            <Message
              key={message.id || index}
              role={message.role}
              content={message.content}
              streaming={message.streaming}
              error={message.error}
            />
          ))}

          {loading && (
            <div className="flex items-center gap-2 text-sm text-[#8fb3d4]">
              <Loader2
                size={16}
                className="animate-spin"
              />
              Streaming from backend...
            </div>
          )}

          {error && (
            <div className="flex items-start gap-3 border border-[#ef7d7d] bg-[#321118] p-4 text-sm text-[#ffd3d3]">
              <AlertCircle
                size={18}
                className="mt-0.5 shrink-0"
              />
              <div>
                <p className="font-semibold">
                  Connection error
                </p>
                <p className="mt-1 text-[#ffb8b8]">
                  {error}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="border-t border-[#1d3554] bg-[#07111f] px-4 py-4 md:px-8">
        <div className="mx-auto w-full max-w-4xl space-y-4">
          <SuggestedPrompts
            prompts={prompts}
            disabled={loading}
            onSelect={handleSend}
          />

          <ChatInput
            value={input}
            onChange={setInput}
            onSend={() => handleSend()}
            disabled={loading}
          />
        </div>
      </div>
    </section>
  );
}

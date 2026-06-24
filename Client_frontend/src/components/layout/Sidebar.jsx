/* Module: Sidebar.jsx. Contains frontend logic. */

import {
  MessageSquare,
  Plus,
} from "lucide-react";
import ConversationList from "./ConvserationList";
import Logo from "./Logo";

/* Sidebar. */
export default function Sidebar({
  conversations,
  activeId,
  onSelectConversation,
  onNewConversation,
  onDeleteConversation,
}) {
  return (
    <aside className="flex w-full flex-col border-b border-[#1d3554] bg-[#07111f] md:h-screen md:w-72 md:border-b-0 md:border-r">
      <div className="flex items-center justify-between gap-4 p-4 md:block md:space-y-5">
        <Logo />

        <button
          onClick={onNewConversation}
          className="flex h-11 shrink-0 items-center justify-center gap-2 rounded-full border border-[#38bdf8] bg-[#38bdf8] px-4 font-semibold text-[#07111f] transition hover:bg-[#7dd3fc] md:w-full"
        >
          <Plus size={17} />
          <span className="hidden md:inline">
            New Chat
          </span>
        </button>
      </div>

      <div className="flex min-h-0 flex-1 flex-col border-t border-[#162945]">
        <div className="flex items-center gap-2 px-4 py-3 text-xs uppercase tracking-[0.18em] text-[#8fb3d4]">
          <MessageSquare size={14} />
          Chats
        </div>

        <ConversationList
          conversations={conversations}
          selected={activeId}
          onSelect={onSelectConversation}
          onDelete={onDeleteConversation}
        />
      </div>
    </aside>
  );
}

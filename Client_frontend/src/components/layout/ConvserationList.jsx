/* Module: ConvserationList.jsx. Contains frontend logic. */

import { Trash2 } from "lucide-react";

/* Conversationlist. */
export default function ConversationList({
  conversations,
  selected,
  onSelect,
  onDelete,
}) {
  return (
    <div className="flex gap-2 overflow-x-auto px-4 pb-4 md:min-h-0 md:flex-1 md:flex-col md:overflow-y-auto">
      {conversations.map((c) => (
        <div
          key={c.id}
          className={`group flex min-w-44 items-center gap-2 border px-3 py-3 text-left text-sm transition md:w-full ${
            selected === c.id
              ? "border-[#38bdf8] bg-[#10213d] text-[#f5fbff]"
              : "border-[#1d3554] bg-[#07111f] text-[#9bb8d3] hover:border-[#254266]"
          }`}
        >
          <button
            onClick={() => onSelect(c.id)}
            className="block min-w-0 flex-1 overflow-hidden text-ellipsis whitespace-nowrap rounded-full text-left"
          >
            {c.title}
          </button>

          <button
            type="button"
            title="Delete chat"
            aria-label={`Delete ${c.title}`}
            onClick={() => {
              onDelete?.(c.id);
            }}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-transparent text-[#8fb3d4] opacity-100 transition hover:border-[#ef7d7d] hover:bg-[#321118] hover:text-[#ffd3d3] md:opacity-0 md:group-hover:opacity-100 md:group-focus-visible:opacity-100"
          >
            <Trash2 size={15} />
          </button>
        </div>
      ))}
    </div>
  );
}

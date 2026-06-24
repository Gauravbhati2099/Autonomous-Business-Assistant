/* Module: ChatInput.jsx. Contains frontend logic. */

import {
  Plus,
  Send,
} from "lucide-react";

/* Chatinput. */
export default function ChatInput({
  value,
  onChange,
  onSend,
  disabled,
}) {
  return (
    <div className="border border-[#254266] bg-[#07111f] p-2 shadow-[6px_6px_0_#020617]">
      <div className="flex items-end gap-2">
        <button
          type="button"
          disabled={disabled}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#38bdf8] bg-[#10213d] text-[#7dd3fc] transition hover:bg-[#17325c] hover:text-[#f5fbff] disabled:cursor-not-allowed disabled:border-[#254266] disabled:text-[#5f7895] disabled:opacity-60"
          title="Add"
          aria-label="Add"
        >
          <Plus size={24} strokeWidth={2.25} />
        </button>

        <textarea
          value={value}
          onChange={(e) =>
            onChange(e.target.value)
          }
          onKeyDown={(e) => {
            if (
              e.key === "Enter" &&
              !e.shiftKey
            ) {
              e.preventDefault();
              onSend();
            }
          }}
          placeholder="Ask anything"
          disabled={disabled}
          rows={1}
          className="max-h-36 min-h-11 flex-1 resize-none bg-transparent px-2 py-2.5 leading-6 text-[#f5fbff] outline-none placeholder:text-[#5f7895] disabled:cursor-not-allowed disabled:opacity-60"
        />

        <button
          onClick={onSend}
          disabled={disabled || !value.trim()}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#38bdf8] bg-[#38bdf8] text-[#07111f] transition hover:bg-[#7dd3fc] disabled:cursor-not-allowed disabled:border-[#254266] disabled:bg-[#10213d] disabled:text-[#5f7895]"
          title="Send"
        >
          <Send size={18} />
        </button>
      </div>
    </div>
  );
}

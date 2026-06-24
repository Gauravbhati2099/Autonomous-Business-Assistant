/* Module: SuggestedPrompts.jsx. Contains frontend logic. */

export default function SuggestedPrompts({
  prompts,
  onSelect,
  disabled,
}) {
  return (
    <div className="grid gap-2 sm:grid-cols-3">
      {prompts.map((prompt) => (
        <button
          key={prompt}
          onClick={() => onSelect(prompt)}
          disabled={disabled}
          className="rounded-full border border-[#1d3554] bg-[#10213d] px-4 py-2 text-left text-sm text-[#9bb8d3] transition hover:border-[#7dd3fc] hover:text-[#f5fbff] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {prompt}
        </button>
      ))}
    </div>
  );
}

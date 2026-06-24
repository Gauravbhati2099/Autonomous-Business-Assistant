/* Module: Message.jsx. Contains frontend logic. */

export default function Message({
  role,
  content,
  streaming,
  error,
}) {
  const isUser = role === "user";

  return (
    <div
      className={`flex ${
        isUser
          ? "justify-end"
          : "justify-start"
      }`}
    >
      <div
        className={`max-w-[min(42rem,92%)] border px-4 py-3 leading-7 shadow-[4px_4px_0_#020617] ${
          isUser
            ? "border-[#38bdf8] bg-[#38bdf8] text-[#07111f]"
            : error
              ? "border-[#ef7d7d] bg-[#321118] text-[#ffd3d3]"
              : "border-[#254266] bg-[#10213d] text-[#eaf6ff]"
        }`}
      >
        <div className="mb-2 text-xs uppercase tracking-[0.18em] opacity-70">
          {isUser ? "You" : "Assistant"}
        </div>

        <p className="whitespace-pre-wrap break-words">
          {content}
          {streaming && (
            <span className="ml-1 inline-block h-4 w-2 animate-pulse bg-current align-middle" />
          )}
        </p>
      </div>
    </div>
  );
}

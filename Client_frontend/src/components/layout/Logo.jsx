/* Module: Logo.jsx. Contains frontend logic. */

export default function Logo() {
  return (
    <div className="flex items-center gap-3">
      <div
        className="flex h-11 w-11 items-center justify-center border border-[#7dd3fc] bg-[#10213d] font-mono text-lg font-bold text-[#38bdf8]"
      >
        PC
      </div>

      <div>
        <h2 className="text-lg font-semibold text-[#f5fbff]">
          PersistChat
        </h2>

        <p className="text-xs uppercase tracking-[0.18em] text-[#8fb3d4]">
          V2 Console
        </p>
      </div>
    </div>
  );
}

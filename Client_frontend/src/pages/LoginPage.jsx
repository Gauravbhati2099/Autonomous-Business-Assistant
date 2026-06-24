/* Module: LoginPage.jsx. Contains frontend logic. */

import { ArrowRight, Monitor } from "lucide-react";

/* Loginpage. */
export default function LoginPage({
  mockUser,
  onLogin,
}) {
  return (
    <main className="min-h-screen bg-[#07111f] text-[#eaf6ff]">
      <div className="mx-auto flex min-h-screen w-full max-w-6xl items-center px-5 py-8">
        <section className="grid w-full gap-8 md:grid-cols-[1.1fr_0.9fr] md:items-center">
          <div className="space-y-7">
            <div className="inline-flex items-center gap-3 border border-[#254266] bg-[#10213d] px-3 py-2 text-xs uppercase tracking-[0.24em] text-[#7dd3fc]">
              <Monitor size={16} />
              Persistent Chat V2
            </div>

            <div className="space-y-4">
              <h1 className="max-w-3xl text-5xl font-semibold leading-tight text-[#f5fbff] md:text-7xl">
                Memory backed chat, tuned for the old terminal soul.
              </h1>

              <p className="max-w-2xl text-lg leading-8 text-[#9bb8d3]">
                Sign in as the mock operator and continue saved
                conversations against the FastAPI and LangGraph backend.
              </p>
            </div>
          </div>

          <div className="border border-[#2f5f8f] bg-[#0b1830] p-4 shadow-[10px_10px_0_#020617]">
            <div className="border border-[#254266] bg-[#07111f] p-5">
              <div className="mb-5 flex items-center justify-between border-b border-[#1d3554] pb-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.22em] text-[#7dd3fc]">
                    Mock Access
                  </p>
                  <h2 className="mt-2 text-2xl font-semibold">
                    Operator Login
                  </h2>
                </div>

                <div className="flex h-12 w-12 items-center justify-center border border-[#7dd3fc] bg-[#10213d] font-semibold">
                  {mockUser.initials}
                </div>
              </div>

              <div className="space-y-4">
                <label className="block">
                  <span className="mb-2 block text-sm text-[#9bb8d3]">
                    User
                  </span>
                  <input
                    value={mockUser.name}
                    readOnly
                    className="w-full border border-[#254266] bg-[#0b1830] px-4 py-3 text-[#f5fbff] outline-none"
                  />
                </label>

                <label className="block">
                  <span className="mb-2 block text-sm text-[#9bb8d3]">
                    Workspace
                  </span>
                  <input
                    value="Local FastAPI backend"
                    readOnly
                    className="w-full border border-[#254266] bg-[#0b1830] px-4 py-3 text-[#f5fbff] outline-none"
                  />
                </label>

                <button
                  onClick={onLogin}
                  className="mt-2 flex w-full items-center justify-center gap-3 rounded-full border border-[#38bdf8] bg-[#38bdf8] px-4 py-3 font-semibold text-[#07111f] transition hover:bg-[#7dd3fc]"
                >
                  Enter Chat
                  <ArrowRight size={18} />
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

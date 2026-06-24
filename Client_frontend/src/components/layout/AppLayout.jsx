/* Module: AppLayout.jsx. Contains frontend logic. */

import Sidebar from "./Sidebar";
import Header from "./Header";
import DeveloperPanel from "../dev/DeveloperPanel";

/* Applayout. */
export default function AppLayout({
  children,
  user,
  developerMode,
  clientLogs,
  conversations,
  activeId,
  onSelectConversation,
  onNewConversation,
  onDeleteConversation,
  onToggleDeveloperMode,
  onLogout,
}) {
  return (
    <div className="min-h-screen bg-[#07111f] text-[#eaf6ff] md:h-screen md:overflow-hidden">
      <div className="flex min-h-screen flex-col md:h-screen md:flex-row">
        <Sidebar
          conversations={conversations}
          activeId={activeId}
          onSelectConversation={onSelectConversation}
          onNewConversation={onNewConversation}
          onDeleteConversation={onDeleteConversation}
        />

        <div className="flex min-h-0 flex-1 flex-col">
          <Header
            user={user}
            developerMode={developerMode}
            onToggleDeveloperMode={
              onToggleDeveloperMode
            }
            onLogout={onLogout}
          />

          <div className="flex min-h-0 flex-1 flex-col border-t border-[#1d3554] bg-[#0b1830] lg:flex-row">
            <main className="min-h-0 flex-1 overflow-hidden">
              {children}
            </main>

            {developerMode && (
              <DeveloperPanel
                user={user}
                clientLogs={clientLogs}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

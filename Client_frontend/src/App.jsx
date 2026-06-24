/* Module: App.jsx. Contains frontend logic. */

import { useState } from "react";
import ChatPage from "./pages/ChatPage";
import LoginPage from "./pages/LoginPage";

const mockUser = {
  id: "mock-user",
  name: "Gaurav Singh Bhati",
  initials: "GB",
  role: "Persistent Operator",
};

/* App. */
export default function App() {
  const [user, setUser] = useState(null);

  if (!user) {
    return (
      <LoginPage
        mockUser={mockUser}
        onLogin={() => setUser(mockUser)}
      />
    );
  }

  return (
    <ChatPage
      user={user}
      onLogout={() => setUser(null)}
    />
  );
}

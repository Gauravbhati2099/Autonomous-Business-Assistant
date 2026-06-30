import { Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { useSidebar } from "../../hooks/useSidebar";

export default function NewChatButton() {
  const navigate = useNavigate();

  const { collapsed } = useSidebar();

  return (
    <button
      onClick={() => navigate("/")}
      className={`
        mx-4
        mt-4
        flex
        items-center
        rounded-xl
        bg-blue-600
        px-4
        py-3
        font-medium
        text-white
        transition-all
        hover:bg-blue-700
        ${
          collapsed
            ? "justify-center"
            : "gap-3"
        }
      `}
    >
      <Plus size={18} />

      {!collapsed && (
        <span>New Chat</span>
      )}
    </button>
  );
}
import SidebarBrand from "./SidebarBrand";
import SidebarFooter from "./SidebarFooter";
import SidebarGroup from "./SidebarGroup";
import SidebarItem from "./SidebarItem";
import { navigation } from "./navigation";
import NewChatButton from "./NewChatButton";
import { currentUser } from "../../app/providers/current-user";
import { useSidebar } from "../../hooks/useSidebar";

export default function Sidebar() {
  const { collapsed } = useSidebar();

  return (
    <aside
      className={`
        flex
        h-screen
        flex-col
        border-r
        border-zinc-800
        bg-zinc-950
        transition-all
        duration-300
        ${collapsed ? "w-20" : "w-72"}
      `}
    >
        <SidebarBrand />

        <NewChatButton />

        <nav className="flex-1 overflow-y-auto px-4 py-6">
        <div className="space-y-8">
          {navigation.map((group) => (
            <SidebarGroup
              key={group.id}
              title={group.title}
            >
              {group.items.map((item) => (
                <SidebarItem
                  key={item.id}
                  item={item}
                />
              ))}
            </SidebarGroup>
          ))}
        </div>
      </nav>

      <SidebarFooter user={currentUser} />
    </aside>
  );
}
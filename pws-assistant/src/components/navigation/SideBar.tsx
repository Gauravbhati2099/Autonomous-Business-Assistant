import SidebarBrand from "./SidebarBrand";
import SidebarGroup from "./SidebarGroup";
import SidebarItem from "./SidebarItem";
import { navigation } from "./navigation";

export default function Sidebar() {
  return (
    <aside className="flex h-screen w-72 flex-col border-r border-zinc-800 bg-zinc-950">
      <SidebarBrand />

      <nav className="flex-1 overflow-y-auto px-4 py-6">
        <div className="space-y-8">
          {navigation.map((group) => (
            <SidebarGroup
              key={group.title}
              title={group.title}
            >
              {group.items.map((item) => (
                <SidebarItem
                  key={item.to}
                  item={item}
                />
              ))}
            </SidebarGroup>
          ))}
        </div>
      </nav>
    </aside>
  );
}
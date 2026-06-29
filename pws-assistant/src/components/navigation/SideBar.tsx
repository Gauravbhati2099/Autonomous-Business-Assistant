import SidebarBrand from "./SidebarBrand";
import SidebarGroup from "./SidebarGroup";
import SidebarItem from "./SidebarItem";
import { navigation } from "./navigation";

export default function Sidebar() {
  return (
    <aside className="flex h-full w-72 flex-col border-r">
      <SidebarBrand />

      <nav className="flex-1 space-y-8 px-4 py-6">
        {navigation.map((group) => (
          <SidebarGroup
            key={group.title}
            title={group.title}
          >
            {group.items.map((item) => (
              <SidebarItem
                key={item.to}
                label={item.label}
                to={item.to}
                icon={item.icon}
              />
            ))}
          </SidebarGroup>
        ))}
      </nav>
    </aside>
  );
}
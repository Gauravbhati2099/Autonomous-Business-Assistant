import SidebarBrand from "./SidebarBrand";
import SidebarGroup from "./SidebarGroup";
import SidebarItem from "./SidebarItem";
import { navigation } from "./navigation";

export default function Sidebar() {
  return (
    <aside className="flex w-72 flex-col border-r">
      <SidebarBrand />

      <div className="flex-1 px-3">
        {navigation.map((group) => (
          <div
            key={group.title}
            className="mb-6"
          >
            <SidebarGroup>
              {group.items.map((item) => (
                <SidebarItem
                  key={item.to}
                  label={item.label}
                  to={item.to}
                />
              ))}
            </SidebarGroup>
          </div>
        ))}
      </div>
    </aside>
  );
}
import { NavLink } from "react-router-dom";
import {
  FiGrid,
  FiHome,
  FiLogOut,
  FiPackage,
  FiShoppingBag,
} from "react-icons/fi";

import { adminSidebarLinks } from "@/data/admin-sidebar-links";
import useLogout from "@/hooks/useLogout";
import { cn } from "@/lib/utils";

const ICONS = {
  FiHome,
  FiGrid,
  FiPackage,
  FiShoppingBag,
};

export default function AdminSidebarContent({ closeSidebar }) {
  const { handleLogout, isLoggingOut } = useLogout({
    redirectTo: "/admin/login",
  });

  return (
    <>
      <div className="border-b border-border px-6 py-6">
        <NavLink
          to="/admin"
          end
          onClick={closeSidebar}
          className="text-2xl font-semibold text-foreground"
        >
          Admin Panel
        </NavLink>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-6">
        {adminSidebarLinks.map((section) => (
          <div key={section.title} className="mb-8">
            <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {section.title}
            </p>

            <div className="space-y-1">
              {section.items.map((item) => {
                const Icon = ICONS[item.icon] || FiHome;

                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={closeSidebar}
                    className={({ isActive }) =>
                      cn(
                        "flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition",
                        isActive
                          ? "bg-primary text-primary-foreground"
                          : "text-muted-foreground hover:bg-surface hover:text-foreground",
                      )
                    }
                  >
                    <Icon size={18} />
                    {item.label}
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="border-t border-border p-4">
        <button
          type="button"
          disabled={isLoggingOut}
          onClick={handleLogout}
          className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium text-destructive transition hover:bg-destructive/10 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <FiLogOut size={18} />
          {isLoggingOut ? "Logging out..." : "Logout"}
        </button>
      </div>
    </>
  );
}

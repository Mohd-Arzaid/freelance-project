import { useState } from "react";
import { Link } from "react-router-dom";
import { FiMenu, FiX } from "react-icons/fi";

import AdminSidebarContent from "@/components/admin/AdminSidebarContent";

// Fashion-style admin sidebar — mobile drawer + desktop sticky
export default function AdminSidebar() {
  const [open, setOpen] = useState(false);

  const closeSidebar = () => setOpen(false);

  return (
    <>
      <header className="fixed top-0 z-40 flex h-16 w-full items-center justify-between border-b border-border bg-background px-4 lg:hidden">
        <Link to="/admin" className="text-xl font-bold text-foreground">
          Admin Panel
        </Link>

        <button
          type="button"
          onClick={() => setOpen(true)}
          className="rounded-lg border border-border p-2 text-foreground"
          aria-label="Open menu"
        >
          <FiMenu size={22} />
        </button>
      </header>

      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={closeSidebar}
        />
      )}

      <aside
        className={`fixed left-0 top-0 z-50 flex h-screen w-72 flex-col border-r border-border bg-background transition-transform duration-300 lg:hidden ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <button
          type="button"
          onClick={closeSidebar}
          className="absolute right-4 top-5 rounded-lg p-2 text-foreground hover:bg-surface"
          aria-label="Close menu"
        >
          <FiX size={22} />
        </button>

        <AdminSidebarContent closeSidebar={closeSidebar} />
      </aside>

      <aside className="sticky top-0 hidden h-screen w-72 flex-col border-r border-border bg-background lg:flex">
        <AdminSidebarContent closeSidebar={closeSidebar} />
      </aside>
    </>
  );
}

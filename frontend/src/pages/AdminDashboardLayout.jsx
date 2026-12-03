import { Outlet } from "react-router-dom";

import AdminSidebar from "@/components/admin/AdminSidebar";

// StudyNotion Dashboard shell + fashion admin layout
export default function AdminDashboardLayout() {
  return (
    <div className="flex min-h-screen bg-background">
      <AdminSidebar />
      <main className="flex-1 overflow-y-auto bg-surface">
        <div className="mx-auto mt-16 max-w-7xl p-4 sm:p-6 lg:mt-0 lg:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

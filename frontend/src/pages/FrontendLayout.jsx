import { Outlet } from "react-router-dom";

import Navbar from "@/components/navbar/Navbar";

export default function FrontendLayout() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-background">
      <Navbar />
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <Outlet />
      </div>
    </div>
  );
}

import { Outlet } from "react-router-dom";

import Navbar from "@/components/navbar/Navbar";
import { cn } from "@/lib/utils";

export default function FrontendLayout({ className }) {
  return (
    <div className={cn("min-h-screen bg-background", className)}>
      <Navbar />
      <div className="overflow-x-hidden">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <Outlet />
        </div>
      </div>
    </div>
  );
}

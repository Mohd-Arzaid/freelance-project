import { cn } from "@/lib/utils";

export default function FrontendLayout({ children, className, style }) {
  return (
    <div className={cn("min-h-screen bg-background", className)} style={style}>
      <div className="overflow-x-hidden">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          {children}
        </div>
      </div>
    </div>
  );
}

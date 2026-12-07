import { cn } from "@/lib/utils";

export default function FrontendLayout({ children, className, style }) {
  return (
    <div className={cn("min-h-screen bg-background", className)} style={style}>
      <div className="flex min-h-0 flex-1 flex-col overflow-x-hidden">
        <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-4 sm:px-6 lg:px-8">
          {children}
        </div>
      </div>
    </div>
  );
}

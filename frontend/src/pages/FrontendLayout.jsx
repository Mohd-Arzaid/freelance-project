import { cn } from "@/lib/utils";

export default function FrontendLayout({ children, className }) {
  return (
    <div className={cn("min-h-screen bg-background", className)}>
      <div className="overflow-x-hidden">{children}</div>
    </div>
  );
}

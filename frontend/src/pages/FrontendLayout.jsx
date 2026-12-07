import { cn } from "@/lib/utils";

export default function FrontendLayout({ children, className, style }) {
  return (
    <div className={cn("min-h-screen bg-background", className)} style={style}>
      <div className="overflow-x-hidden">{children}</div>
    </div>
  );
}

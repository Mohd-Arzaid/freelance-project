import { cn } from "@/lib/utils";

export default function Input({ label, error, className, ...props }) {
  const inputClasses = cn(
    "mt-1 w-full rounded-lg border bg-background px-4 text-foreground outline-none transition-colors placeholder:text-muted-foreground h-12",
    error
      ? "border-destructive focus:border-destructive"
      : "border-border focus:border-primary",
    className,
  );

  return (
    <div className="w-full space-y-2">
      {label && (
        <label className="block text-sm font-medium text-foreground">
          {label}
        </label>
      )}

      <input className={inputClasses} {...props} />

      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}

import { cn } from "@/lib/utils";

export default function Input({ label, error, className, ...props }) {
  const inputClasses = cn(
    "w-full rounded-lg bg-white text-neutral-900 placeholder:text-neutral-400 outline-none transition-colors duration-200 h-12 px-4 border",
    error
      ? "border-red-500 focus:border-red-600 focus:ring-2 focus:ring-red-100"
      : "border-neutral-200 focus:border-neutral-900 focus:ring-2 focus:ring-neutral-100",
    className,
  );

  return (
    <div className="w-full space-y-2">
      {label && (
        <label className="block text-sm font-medium text-neutral-800">
          {label}
        </label>
      )}

      <input className={inputClasses} {...props} />

      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}

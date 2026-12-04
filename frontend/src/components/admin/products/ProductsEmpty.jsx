import { FiPackage } from "react-icons/fi";

// Empty products state — shown when the admin has no products yet
export default function ProductsEmpty() {
  return (
    <div className="mt-8 rounded-2xl border border-border bg-background px-6 py-16 text-center sm:px-10">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-surface text-primary">
        <FiPackage size={28} />
      </span>

      <h2 className="mt-5 text-xl font-semibold text-foreground">
        No products yet
      </h2>
      <p className="mt-2 text-sm text-muted-foreground sm:text-base">
        Products you add will show up here so you can manage them for the
        customer store.
      </p>
    </div>
  );
}

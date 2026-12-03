import { FiGrid, FiPlus } from "react-icons/fi";

import Button from "@/components/ui/button";

// Fashion account-orders empty — single CTA (header Add nahi jab empty)
export default function CategoriesEmpty({ onAdd }) {
  return (
    <div className="mt-8 rounded-2xl border border-border bg-background px-6 py-16 text-center sm:px-10">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-surface text-primary">
        <FiGrid size={28} />
      </span>

      <h2 className="mt-5 text-xl font-semibold text-foreground">
        No categories yet
      </h2>
      <p className="mt-2 text-sm text-muted-foreground sm:text-base">
        Create your first category so products can be grouped in the customer
        store.
      </p>

      <div className="mt-6">
        <Button type="button" leftIcon={<FiPlus size={18} />} onClick={onAdd}>
          Add category
        </Button>
      </div>
    </div>
  );
}

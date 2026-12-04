import { FiPackage } from "react-icons/fi";

import Button from "@/components/ui/button";
import Input from "@/components/ui/input";
import CategoryImageField from "@/components/admin/categories/CategoryImageField";
import { cn } from "@/lib/utils";

const UNIT_OPTIONS = [
  { value: "g", label: "g" },
  { value: "kg", label: "kg" },
  { value: "piece", label: "piece" },
  { value: "pack", label: "pack" },
];

const selectClassName = (hasError) =>
  cn(
    "mt-1 h-12 w-full rounded-lg border bg-background px-4 text-foreground outline-none transition-colors",
    hasError
      ? "border-destructive focus:border-destructive"
      : "border-border focus:border-primary",
  );

// Product create/edit form (no URL image input)
export default function ProductForm({
  register,
  errors,
  isSubmitting,
  isActiveChecked,
  isPrebookChecked,
  setValue,
  formMode,
  categories,
  imagePreviewUrl,
  onImageSelect,
  onImageClear,
  onCancel,
  onSubmit,
}) {
  return (
    <form
      onSubmit={onSubmit}
      className="mt-8 space-y-5 rounded-2xl border border-border bg-background p-6"
    >
      <div className="mb-5 flex items-center gap-3 border-b border-border pb-5">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-surface text-primary">
          <FiPackage size={20} />
        </span>
        <h2 className="text-lg font-semibold text-foreground">
          {formMode === "edit" ? "Edit product" : "New product"}
        </h2>
      </div>

      <Input
        label="Name"
        placeholder="Chicken Biryani Cuts"
        error={errors.name?.message}
        {...register("name")}
      />

      <Input
        label="Slug"
        placeholder="chicken-biryani-cuts"
        error={errors.slug?.message}
        {...register("slug")}
      />

      <Input
        label="Product code"
        placeholder="CH-001 (optional)"
        error={errors.productCode?.message}
        {...register("productCode")}
      />

      <div className="w-full space-y-2">
        <label className="block text-sm font-medium text-foreground">
          Category
        </label>
        <select
          className={selectClassName(Boolean(errors.category))}
          {...register("category")}
        >
          <option value="">Select a category</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
              {!category.isActive ? " (inactive)" : ""}
            </option>
          ))}
        </select>
        {errors.category && (
          <p className="text-sm text-destructive">{errors.category.message}</p>
        )}
      </div>

      <div className="w-full space-y-2">
        <label className="block text-sm font-medium text-foreground">
          Description
        </label>
        <textarea
          rows={3}
          placeholder="Optional short description"
          className={cn(
            "mt-1 w-full rounded-lg border bg-background px-4 py-3 text-foreground outline-none transition-colors placeholder:text-muted-foreground",
            errors.description
              ? "border-destructive focus:border-destructive"
              : "border-border focus:border-primary",
          )}
          {...register("description")}
        />
        {errors.description && (
          <p className="text-sm text-destructive">
            {errors.description.message}
          </p>
        )}
      </div>

      <CategoryImageField
        previewUrl={imagePreviewUrl}
        onSelect={onImageSelect}
        onClear={onImageClear}
      />

      <div className="grid gap-5 sm:grid-cols-2">
        <Input
          label="Price (₹)"
          type="number"
          min={0}
          step="0.01"
          error={errors.price?.message}
          {...register("price")}
        />
        <Input
          label="Max retail price (₹)"
          type="number"
          min={0}
          step="0.01"
          error={errors.maxRetailPrice?.message}
          {...register("maxRetailPrice")}
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Input
          label="Net weight"
          type="number"
          min={0}
          step="0.01"
          error={errors.netWeight?.message}
          {...register("netWeight")}
        />
        <div className="w-full space-y-2">
          <label className="block text-sm font-medium text-foreground">
            Unit
          </label>
          <select
            className={selectClassName(Boolean(errors.unit))}
            {...register("unit")}
          >
            {UNIT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          {errors.unit && (
            <p className="text-sm text-destructive">{errors.unit.message}</p>
          )}
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        <Input
          label="Stock"
          type="number"
          min={0}
          step={1}
          error={errors.stock?.message}
          {...register("stock")}
        />
        <Input
          label="Low stock threshold"
          type="number"
          min={0}
          step={1}
          error={errors.lowStockThreshold?.message}
          {...register("lowStockThreshold")}
        />
        <Input
          label="Sort order"
          type="number"
          min={0}
          step={1}
          error={errors.sortOrder?.message}
          {...register("sortOrder")}
        />
      </div>

      <Input
        label="Cutting options"
        placeholder="Curry Cut, Biryani Cut"
        error={errors.cuttingOptions?.message}
        {...register("cuttingOptions")}
      />

      <label className="flex cursor-pointer items-center gap-3 text-sm text-foreground">
        <input
          type="checkbox"
          className="h-4 w-4 rounded border-border"
          checked={isPrebookChecked}
          onChange={(event) => setValue("isPrebook", event.target.checked)}
        />
        Prebook (advance order)
      </label>

      <label className="flex cursor-pointer items-center gap-3 text-sm text-foreground">
        <input
          type="checkbox"
          className="h-4 w-4 rounded border-border"
          checked={isActiveChecked}
          onChange={(event) => setValue("isActive", event.target.checked)}
        />
        Active (visible in customer store)
      </label>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Button type="submit" fullWidth disabled={isSubmitting}>
          {isSubmitting
            ? "Saving..."
            : formMode === "edit"
              ? "Save changes"
              : "Create product"}
        </Button>
        <Button
          type="button"
          variant="outline"
          fullWidth
          disabled={isSubmitting}
          onClick={onCancel}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}

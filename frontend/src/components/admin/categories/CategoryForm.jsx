import { FiGrid } from "react-icons/fi";

import Button from "@/components/ui/button";
import Input from "@/components/ui/input";
import CategoryImageField from "@/components/admin/categories/CategoryImageField";
import { cn } from "@/lib/utils";

// Addresses-style form chrome + Fashion image tile (no URL input)
export default function CategoryForm({
  register,
  errors,
  isSubmitting,
  isActiveChecked,
  setValue,
  formMode,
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
          <FiGrid size={20} />
        </span>
        <h2 className="text-lg font-semibold text-foreground">
          {formMode === "edit" ? "Edit category" : "New category"}
        </h2>
      </div>

      <Input
        label="Name"
        placeholder="Fresh Chicken"
        error={errors.name?.message}
        {...register("name")}
      />

      <Input
        label="Slug"
        placeholder="fresh-chicken"
        error={errors.slug?.message}
        {...register("slug")}
      />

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
              : "border-border focus:border-primary"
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

      <Input
        label="Sort order"
        type="number"
        min={0}
        step={1}
        error={errors.sortOrder?.message}
        {...register("sortOrder")}
      />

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
            : "Create category"}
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

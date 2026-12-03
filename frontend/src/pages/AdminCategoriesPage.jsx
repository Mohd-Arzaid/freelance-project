import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FiPlus } from "react-icons/fi";
import toast from "react-hot-toast";

import Button from "@/components/ui/button";
import CategoriesEmpty from "@/components/admin/categories/CategoriesEmpty";
import CategoriesTable from "@/components/admin/categories/CategoriesTable";
import CategoryForm from "@/components/admin/categories/CategoryForm";
import { categoryFormSchema } from "@/schemas/category.schema";
import {
  getAllCategories,
  createCategory,
  updateCategory,
  deactivateCategory,
} from "@/api-services/category.service";

const getCreateDefaults = () => ({
  name: "",
  slug: "",
  description: "",
  image: "",
  isActive: true,
  sortOrder: 0,
});

const getEditDefaults = (category) => ({
  name: category.name || "",
  slug: category.slug || "",
  description: category.description || "",
  image: category.image || "",
  isActive: Boolean(category.isActive),
  sortOrder: category.sortOrder ?? 0,
});

const getApiErrorMessage = (error, fallback) =>
  error.response?.data?.errors?.[0] ||
  error.response?.data?.message ||
  error.message ||
  fallback;

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [formMode, setFormMode] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [pendingId, setPendingId] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(categoryFormSchema),
    defaultValues: getCreateDefaults(),
  });

  const isActiveChecked = watch("isActive");

  const fetchCategories = useCallback(async () => {
    try {
      const response = await getAllCategories();
      setCategories(response?.data || []);
    } catch (error) {
      console.error(
        "GET ALL CATEGORIES API ERROR............",
        error.response?.data || error.message,
      );
      toast.error(getApiErrorMessage(error, "Failed to load categories."));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const closeForm = () => {
    setFormMode(null);
    setEditingId(null);
    reset(getCreateDefaults());
  };

  const openCreateForm = () => {
    setFormMode("create");
    setEditingId(null);
    reset(getCreateDefaults());
  };

  const openEditForm = (category) => {
    setFormMode("edit");
    setEditingId(category.id);
    reset(getEditDefaults(category));
  };

  const handleSaveCategory = async (data) => {
    const payload = {
      name: data.name,
      slug: data.slug,
      description: data.description || "",
      image: data.image || "",
      isActive: data.isActive,
      sortOrder: data.sortOrder,
    };

    try {
      if (formMode === "edit" && editingId) {
        const response = await updateCategory(editingId, payload);
        toast.success(response?.message || "Category updated");
      } else {
        const response = await createCategory(payload);
        toast.success(response?.message || "Category created");
      }

      closeForm();
      await fetchCategories();
    } catch (error) {
      console.error(
        "SAVE CATEGORY API ERROR............",
        error.response?.data || error.message,
      );
      toast.error(getApiErrorMessage(error, "Failed to save category."));
    }
  };

  const handleDeactivate = async (category) => {
    const confirmed = window.confirm(
      `Deactivate "${category.name}"? It will hide from the customer store.`,
    );
    if (!confirmed) return;

    setPendingId(category.id);

    try {
      const response = await deactivateCategory(category.id);
      toast.success(response?.message || "Category deactivated");
      await fetchCategories();
    } catch (error) {
      console.error(
        "DEACTIVATE CATEGORY API ERROR............",
        error.response?.data || error.message,
      );
      toast.error(getApiErrorMessage(error, "Failed to deactivate category."));
    } finally {
      setPendingId(null);
    }
  };

  return (
    <section>
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
        <div>
          <h2 className="text-3xl font-semibold text-foreground">Categories</h2>
          <p className="mt-2 text-muted-foreground">
            Add and manage categories for the customer store.
          </p>
        </div>

        {formMode === null && categories.length > 0 && (
          <Button
            type="button"
            leftIcon={<FiPlus size={18} />}
            onClick={openCreateForm}
          >
            Add category
          </Button>
        )}
      </div>

      {formMode !== null ? (
        <CategoryForm
          register={register}
          errors={errors}
          isSubmitting={isSubmitting}
          isActiveChecked={isActiveChecked}
          setValue={setValue}
          formMode={formMode}
          onCancel={closeForm}
          onSubmit={handleSubmit(handleSaveCategory)}
        />
      ) : isLoading ? (
        <p className="mt-8 text-sm text-muted-foreground">
          Loading categories...
        </p>
      ) : categories.length === 0 ? (
        <CategoriesEmpty onAdd={openCreateForm} />
      ) : (
        <CategoriesTable
          categories={categories}
          pendingId={pendingId}
          onEdit={openEditForm}
          onDeactivate={handleDeactivate}
        />
      )}
    </section>
  );
}

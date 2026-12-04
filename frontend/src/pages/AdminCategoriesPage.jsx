import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FiPlus } from "react-icons/fi";
import toast from "react-hot-toast";

import Button from "@/components/ui/button";
import ConfirmModal from "@/components/ui/confirm-modal";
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
  isActive: true,
  sortOrder: 0,
});

const getEditDefaults = (category) => ({
  name: category.name || "",
  slug: category.slug || "",
  description: category.description || "",
  isActive: Boolean(category.isActive),
  sortOrder: category.sortOrder ?? 0,
});

const getApiErrorMessage = (error, fallback) =>
  error.response?.data?.errors?.[0] ||
  error.response?.data?.message ||
  error.message ||
  fallback;

const revokeIfBlob = (url) => {
  if (url?.startsWith("blob:")) {
    URL.revokeObjectURL(url);
  }
};

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [formMode, setFormMode] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [pendingId, setPendingId] = useState(null);
  const [confirmCategory, setConfirmCategory] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState("");
  const [clearImage, setClearImage] = useState(false);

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

  const resetImageState = useCallback(() => {
    setImagePreviewUrl((prev) => {
      revokeIfBlob(prev);
      return "";
    });
    setImageFile(null);
    setClearImage(false);
  }, []);

  const fetchCategories = useCallback(async () => {
    try {
      const response = await getAllCategories();
      setCategories(response?.data || []);
    } catch (error) {
      console.error(
        "GET ALL CATEGORIES API ERROR............",
        error.response?.data || error.message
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
    resetImageState();
  };

  const openCreateForm = () => {
    setFormMode("create");
    setEditingId(null);
    reset(getCreateDefaults());
    resetImageState();
  };

  const openEditForm = (category) => {
    setFormMode("edit");
    setEditingId(category.id);
    reset(getEditDefaults(category));
    resetImageState();
    setImagePreviewUrl(category.image || "");
    setClearImage(false);
  };

  const handleImageSelect = (file) => {
    setImagePreviewUrl((prev) => {
      revokeIfBlob(prev);
      return URL.createObjectURL(file);
    });
    setImageFile(file);
    setClearImage(false);
  };

  const handleImageClear = () => {
    setImagePreviewUrl((prev) => {
      revokeIfBlob(prev);
      return "";
    });
    setImageFile(null);
    // Edit pe existing Cloudinary URL clear karna hai
    if (formMode === "edit") {
      setClearImage(true);
    }
  };

  const buildCategoryFormData = (data) => {
    const formData = new FormData();
    formData.append("name", data.name);
    formData.append("slug", data.slug);
    formData.append("description", data.description || "");
    formData.append("isActive", String(data.isActive));
    formData.append("sortOrder", String(data.sortOrder));

    if (imageFile) {
      formData.append("image", imageFile);
    }

    if (clearImage && !imageFile) {
      formData.append("clearImage", "true");
    }

    return formData;
  };

  const handleSaveCategory = async (data) => {
    const formData = buildCategoryFormData(data);

    try {
      if (formMode === "edit" && editingId) {
        const response = await updateCategory(editingId, formData);
        toast.success(response?.message || "Category updated");
      } else {
        const response = await createCategory(formData);
        toast.success(response?.message || "Category created");
      }

      closeForm();
      await fetchCategories();
    } catch (error) {
      console.error(
        "SAVE CATEGORY API ERROR............",
        error.response?.data || error.message
      );
      toast.error(getApiErrorMessage(error, "Failed to save category."));
    }
  };

  const requestDeactivate = (category) => {
    setConfirmCategory(category);
  };

  const closeDeactivateModal = () => {
    if (pendingId) return;
    setConfirmCategory(null);
  };

  const confirmDeactivate = async () => {
    if (!confirmCategory) return;

    setPendingId(confirmCategory.id);

    try {
      const response = await deactivateCategory(confirmCategory.id);
      toast.success(response?.message || "Category deactivated");
      setConfirmCategory(null);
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
    <section className="w-full min-w-0">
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
          imagePreviewUrl={imagePreviewUrl}
          onImageSelect={handleImageSelect}
          onImageClear={handleImageClear}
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
          onDeactivate={requestDeactivate}
        />
      )}

      <ConfirmModal
        open={Boolean(confirmCategory)}
        title="Deactivate category"
        description={
          confirmCategory
            ? `Deactivate "${confirmCategory.name}"? It will hide from the customer store.`
            : ""
        }
        confirmLabel="Deactivate"
        cancelLabel="Cancel"
        variant="destructive"
        isLoading={Boolean(pendingId && confirmCategory)}
        onCancel={closeDeactivateModal}
        onConfirm={confirmDeactivate}
      />
    </section>
  );
}

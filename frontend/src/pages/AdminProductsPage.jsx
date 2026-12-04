import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FiPlus } from "react-icons/fi";
import toast from "react-hot-toast";

import Button from "@/components/ui/button";
import ProductsEmpty from "@/components/admin/products/ProductsEmpty";
import ProductsTable from "@/components/admin/products/ProductsTable";
import ProductForm from "@/components/admin/products/ProductForm";
import { productFormSchema } from "@/schemas/product.schema";
import {
  getAllProducts,
  createProduct,
} from "@/api-services/product.service";
import { getAllCategories } from "@/api-services/category.service";

const getCreateDefaults = () => ({
  name: "",
  slug: "",
  productCode: "",
  category: "",
  description: "",
  price: 0,
  maxRetailPrice: 0,
  netWeight: 0,
  unit: "g",
  stock: 0,
  lowStockThreshold: 5,
  sortOrder: 0,
  cuttingOptions: "",
  isPrebook: false,
  isActive: true,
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

export default function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [formMode, setFormMode] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(productFormSchema),
    defaultValues: getCreateDefaults(),
  });

  const isActiveChecked = watch("isActive");
  const isPrebookChecked = watch("isPrebook");

  const resetImageState = useCallback(() => {
    setImagePreviewUrl((prev) => {
      revokeIfBlob(prev);
      return "";
    });
    setImageFile(null);
  }, []);

  const fetchProducts = useCallback(async () => {
    try {
      const response = await getAllProducts();
      setProducts(response?.data || []);
    } catch (error) {
      console.error(
        "GET ALL PRODUCTS API ERROR............",
        error.response?.data || error.message,
      );
      toast.error(getApiErrorMessage(error, "Failed to load products."));
    } finally {
      setIsLoading(false);
    }
  }, []);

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
    }
  }, []);

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, [fetchProducts, fetchCategories]);

  const closeForm = () => {
    setFormMode(null);
    reset(getCreateDefaults());
    resetImageState();
  };

  const openCreateForm = () => {
    setFormMode("create");
    reset(getCreateDefaults());
    resetImageState();
  };

  const handleImageSelect = (file) => {
    setImagePreviewUrl((prev) => {
      revokeIfBlob(prev);
      return URL.createObjectURL(file);
    });
    setImageFile(file);
  };

  const handleImageClear = () => {
    setImagePreviewUrl((prev) => {
      revokeIfBlob(prev);
      return "";
    });
    setImageFile(null);
  };

  const buildProductFormData = (data) => {
    const formData = new FormData();

    formData.append("name", data.name);
    formData.append("slug", data.slug);
    formData.append("category", data.category);
    formData.append("description", data.description || "");
    formData.append("price", String(data.price));
    formData.append("maxRetailPrice", String(data.maxRetailPrice));
    formData.append("netWeight", String(data.netWeight));
    formData.append("unit", data.unit);
    formData.append("stock", String(data.stock));
    formData.append("lowStockThreshold", String(data.lowStockThreshold));
    formData.append("sortOrder", String(data.sortOrder));
    formData.append("cuttingOptions", JSON.stringify(data.cuttingOptions || []));
    formData.append("isPrebook", String(data.isPrebook));
    formData.append("isActive", String(data.isActive));

    if (data.productCode) {
      formData.append("productCode", data.productCode);
    }

    if (imageFile) {
      formData.append("image", imageFile);
    }

    return formData;
  };

  const handleSaveProduct = async (data) => {
    const formData = buildProductFormData(data);

    try {
      const response = await createProduct(formData);
      toast.success(response?.message || "Product created");
      closeForm();
      await fetchProducts();
    } catch (error) {
      console.error(
        "SAVE PRODUCT API ERROR............",
        error.response?.data || error.message,
      );
      toast.error(getApiErrorMessage(error, "Failed to save product."));
    }
  };

  return (
    <section className="w-full min-w-0">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
        <div>
          <h2 className="text-3xl font-semibold text-foreground">Products</h2>
          <p className="mt-2 text-muted-foreground">
            View and manage products for the customer store.
          </p>
        </div>

        {formMode === null && products.length > 0 && (
          <Button
            type="button"
            leftIcon={<FiPlus size={18} />}
            onClick={openCreateForm}
          >
            Add product
          </Button>
        )}
      </div>

      {formMode !== null ? (
        <ProductForm
          register={register}
          errors={errors}
          isSubmitting={isSubmitting}
          isActiveChecked={isActiveChecked}
          isPrebookChecked={isPrebookChecked}
          setValue={setValue}
          categories={categories}
          imagePreviewUrl={imagePreviewUrl}
          onImageSelect={handleImageSelect}
          onImageClear={handleImageClear}
          onCancel={closeForm}
          onSubmit={handleSubmit(handleSaveProduct)}
        />
      ) : isLoading ? (
        <p className="mt-8 text-sm text-muted-foreground">
          Loading products...
        </p>
      ) : products.length === 0 ? (
        <ProductsEmpty onAdd={openCreateForm} />
      ) : (
        <ProductsTable products={products} />
      )}
    </section>
  );
}

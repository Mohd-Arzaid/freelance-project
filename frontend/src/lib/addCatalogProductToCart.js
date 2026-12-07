import toast from "react-hot-toast";

import { getProductBySlug } from "@/api-services/product.service";
import { useCartStore } from "@/store/cart.store";

/**
 * Resolve a home/catalog teaser by slug against the live product API,
 * then add the real Mongo product id / image / stock to the cart.
 * Falls back only for toast messaging — never writes fake teaser ids.
 */
export default async function addCatalogProductToCart({
  slug,
  selectedCut = "Standard",
  quantity = 1,
  fallbackName = "Item",
}) {
  if (!slug) {
    toast.error("This product is unavailable right now.");
    return false;
  }

  try {
    const response = await getProductBySlug(slug);
    const product = response?.data;

    if (!product?.id) {
      throw new Error("Product not found");
    }

    useCartStore.getState().addItem({
      product: {
        id: product.id,
        slug: product.slug,
        name: product.name,
        image: product.image,
        price: product.price,
        stock: product.stock,
      },
      selectedCut,
      quantity,
    });

    toast.success(`Added ${product.name} to cart`);
    return true;
  } catch (error) {
    console.error(
      "ADD CATALOG PRODUCT TO CART ERROR............",
      error.response?.data || error.message,
    );
    toast.error(
      error.response?.data?.message ||
        `Could not add ${fallbackName}. Try from Shop.`,
    );
    return false;
  }
}

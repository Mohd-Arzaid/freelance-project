import axios from "axios";
import { productEndpoints } from "./api";

const {
  GET_ACTIVE_PRODUCTS_API,
  GET_PRODUCT_BY_SLUG_API,
  GET_ALL_PRODUCTS_API,
  CREATE_PRODUCT_API,
  UPDATE_PRODUCT_API,
  DEACTIVATE_PRODUCT_API,
} = productEndpoints;

// Optional filters -> ?category= ?search= ?minPrice= ?maxPrice= ?cuttingOption=
export const getActiveProducts = async ({
  category,
  search,
  minPrice,
  maxPrice,
  cuttingOption,
} = {}) => {
  const params = {};

  if (category) {
    params.category = category;
  }

  if (search) {
    params.search = search;
  }

  // 0 is a valid bound — only skip null/undefined/""
  if (minPrice !== null && minPrice !== undefined && minPrice !== "") {
    params.minPrice = minPrice;
  }

  if (maxPrice !== null && maxPrice !== undefined && maxPrice !== "") {
    params.maxPrice = maxPrice;
  }

  if (cuttingOption) {
    params.cuttingOption = cuttingOption;
  }

  const response = await axios.get(GET_ACTIVE_PRODUCTS_API, {
    params,
    withCredentials: true,
  });

  console.log("GET ACTIVE PRODUCTS API RESPONSE............", response);

  if (!response?.data?.success) {
    throw new Error(response?.data?.message || "Failed to fetch products");
  }

  return response.data;
};

export const getProductBySlug = async (slug) => {
  const response = await axios.get(GET_PRODUCT_BY_SLUG_API(slug), {
    withCredentials: true,
  });

  console.log("GET PRODUCT BY SLUG API RESPONSE............", response);

  if (!response?.data?.success) {
    throw new Error(response?.data?.message || "Failed to fetch product");
  }

  return response.data;
};

export const getAllProducts = async () => {
  const response = await axios.get(GET_ALL_PRODUCTS_API, {
    withCredentials: true,
  });

  console.log("GET ALL PRODUCTS API RESPONSE............", response);

  if (!response?.data?.success) {
    throw new Error(response?.data?.message || "Failed to fetch products");
  }

  return response.data;
};

// FormData multipart — do not set Content-Type (browser sets boundary)
export const createProduct = async (formData) => {
  const response = await axios.post(CREATE_PRODUCT_API, formData, {
    withCredentials: true,
  });

  console.log("CREATE PRODUCT API RESPONSE............", response);

  if (!response?.data?.success) {
    throw new Error(response?.data?.message || "Failed to create product");
  }

  return response.data;
};

export const updateProduct = async (productId, formData) => {
  const response = await axios.patch(
    UPDATE_PRODUCT_API(productId),
    formData,
    {
      withCredentials: true,
    },
  );

  console.log("UPDATE PRODUCT API RESPONSE............", response);

  if (!response?.data?.success) {
    throw new Error(response?.data?.message || "Failed to update product");
  }

  return response.data;
};

export const deactivateProduct = async (productId) => {
  const response = await axios.patch(
    DEACTIVATE_PRODUCT_API(productId),
    {},
    {
      withCredentials: true,
    },
  );

  console.log("DEACTIVATE PRODUCT API RESPONSE............", response);

  if (!response?.data?.success) {
    throw new Error(response?.data?.message || "Failed to deactivate product");
  }

  return response.data;
};

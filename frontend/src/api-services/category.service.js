import axios from "axios";
import { categoryEndpoints } from "./api";

const {
  GET_ACTIVE_CATEGORIES_API,
  GET_ALL_CATEGORIES_API,
  CREATE_CATEGORY_API,
  UPDATE_CATEGORY_API,
  DEACTIVATE_CATEGORY_API,
} = categoryEndpoints;

export const getActiveCategories = async () => {
  const response = await axios.get(GET_ACTIVE_CATEGORIES_API, {
    withCredentials: true,
  });

  console.log("GET ACTIVE CATEGORIES API RESPONSE............", response);

  if (!response?.data?.success) {
    throw new Error(response?.data?.message || "Failed to fetch categories");
  }

  return response.data;
};

export const getAllCategories = async () => {
  const response = await axios.get(GET_ALL_CATEGORIES_API, {
    withCredentials: true,
  });

  console.log("GET ALL CATEGORIES API RESPONSE............", response);

  if (!response?.data?.success) {
    throw new Error(response?.data?.message || "Failed to fetch categories");
  }

  return response.data;
};

// FormData multipart — do not set Content-Type (browser sets boundary)
export const createCategory = async (formData) => {
  const response = await axios.post(CREATE_CATEGORY_API, formData, {
    withCredentials: true,
  });

  console.log("CREATE CATEGORY API RESPONSE............", response);

  if (!response?.data?.success) {
    throw new Error(response?.data?.message || "Failed to create category");
  }

  return response.data;
};

export const updateCategory = async (categoryId, formData) => {
  const response = await axios.patch(
    UPDATE_CATEGORY_API(categoryId),
    formData,
    {
      withCredentials: true,
    },
  );

  console.log("UPDATE CATEGORY API RESPONSE............", response);

  if (!response?.data?.success) {
    throw new Error(response?.data?.message || "Failed to update category");
  }

  return response.data;
};

export const deactivateCategory = async (categoryId) => {
  const response = await axios.patch(
    DEACTIVATE_CATEGORY_API(categoryId),
    {},
    {
      withCredentials: true,
    },
  );

  console.log("DEACTIVATE CATEGORY API RESPONSE............", response);

  if (!response?.data?.success) {
    throw new Error(response?.data?.message || "Failed to deactivate category");
  }

  return response.data;
};

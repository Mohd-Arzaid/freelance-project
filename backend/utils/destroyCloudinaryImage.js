import cloudinary from "../config/cloudinary.js";

// Derive Cloudinary public_id from a secure_url (best-effort).
// Example:
// https://res.cloudinary.com/demo/image/upload/v123/freelance-project/categories/abc.jpg
// → freelance-project/categories/abc
const getPublicIdFromUrl = (imageUrl) => {
  if (!imageUrl || typeof imageUrl !== "string") return null;
  if (!imageUrl.includes("res.cloudinary.com")) return null;

  try {
    const pathname = new URL(imageUrl).pathname;
    // /<cloud>/image/upload/v123/folder/name.ext OR /<cloud>/image/upload/folder/name.ext
    const uploadMarker = "/upload/";
    const uploadIndex = pathname.indexOf(uploadMarker);
    if (uploadIndex === -1) return null;

    let rest = pathname.slice(uploadIndex + uploadMarker.length);
    // Drop version segment v123456/
    rest = rest.replace(/^v\d+\//, "");
    // Drop extension
    rest = rest.replace(/\.[^/.]+$/, "");

    return rest || null;
  } catch {
    return null;
  }
};

// Best-effort destroy — never throws to callers
const destroyCloudinaryImage = async (imageUrl) => {
  const publicId = getPublicIdFromUrl(imageUrl);
  if (!publicId) return;

  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (error) {
    console.error("Cloudinary destroy failed:", publicId, error?.message || error);
  }
};

export default destroyCloudinaryImage;

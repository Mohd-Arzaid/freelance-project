// Job-portal style multer — RAM buffer for Cloudinary (disk pe save nahi)
import multer from "multer";

const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

const storage = multer.memoryStorage();

const imageUpload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_IMAGE_TYPES.has(file.mimetype)) {
      return cb(
        new Error("Only JPEG, PNG, WEBP, or GIF images are allowed"),
        false,
      );
    }
    return cb(null, true);
  },
}).single("image");

// Wrap multer so size/MIME errors → JSON 400 (HTML dump nahi)
export const singleImageUpload = (req, res, next) => {
  imageUpload(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      if (err.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({
          success: false,
          message: "Image must be 5MB or less",
        });
      }

      return res.status(400).json({
        success: false,
        message: err.message || "Invalid image upload",
      });
    }

    if (err) {
      return res.status(400).json({
        success: false,
        message: err.message || "Invalid image file",
      });
    }

    return next();
  });
};
